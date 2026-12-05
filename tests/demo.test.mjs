// SPDX-License-Identifier: MIT
// Copyright (c) 2026 conz
// The neutral pedal enclosure: the parts and materials the viewer and the checks expect, its controls, its size.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync, existsSync, mkdtempSync, mkdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { NEEDS_NUMPY, pyCode } from './helpers/python.mjs';

const DEMO = fileURLToPath(new URL('../kit/look/demo/', import.meta.url));
const GLB = join(DEMO, 'out', 'enclosure.glb');
const NODES = ['enclosure', 'footswitch_1', 'knob_1', 'knob_2', 'led_1', 'toggle_1'];
const MATERIALS = ['mat_black', 'mat_chrome', 'mat_enclosure', 'mat_knob_metal', 'mat_knob_top', 'mat_led',
                   'mat_led_funnel'];

function glbJson(file) {
  const b = readFileSync(file);
  assert.equal(b.readUInt32LE(0), 0x46546c67, 'not a GLB');
  const len = b.readUInt32LE(12);
  assert.equal(b.readUInt32LE(16), 0x4e4f534a, 'the first chunk is not JSON');
  return JSON.parse(b.subarray(20, 20 + len).toString('utf8'));
}
const names = (list) => (list ?? []).map((x) => x.name).sort();

test('the enclosure has exactly the expected parts and materials', () => {
  const j = glbJson(GLB);
  assert.deepEqual(names(j.nodes), NODES);
  assert.deepEqual(names(j.materials), MATERIALS);
});

test('the controls name parts that exist, parameters 0 to 3 once each, and the LED follows the footswitch', () => {
  const nodes = new Set(names(glbJson(GLB).nodes));
  const { controls } = JSON.parse(readFileSync(join(DEMO, 'out', 'enclosure.controls.json'), 'utf8'));
  for (const c of controls) assert.ok(nodes.has(c.node), c.node);
  const params = controls.filter((c) => 'param' in c).map((c) => c.param).sort();
  assert.deepEqual(params, [0, 1, 2, 3]);
  assert.deepEqual(controls.map((c) => [c.id, c.kind]),
    [['knob_1', 'knob'], ['knob_2', 'knob'], ['toggle_1', 'toggle'], ['footswitch_1', 'footswitch'], ['led_1', 'led']]);
  assert.equal(controls.find((c) => c.id === 'toggle_1').positions, 2);
  assert.equal(controls.find((c) => c.id === 'led_1').follows, 'footswitch_1');
});

test('the movable parts rest unturned, about their pivots, as the viewer turns them', () => {
  for (const n of glbJson(GLB).nodes) {
    if (n.name === 'enclosure') continue;
    const q = n.rotation ?? [0, 0, 0, 1];
    assert.deepEqual(q.map((v) => Math.round(v * 1e6) / 1e6), [0, 0, 0, 1], n.name);
  }
});

test('the file is under 2 MB and look.json measures only materials it has', () => {
  assert.ok(statSync(GLB).size < 2 * 1024 * 1024, `${statSync(GLB).size} bytes`);
  const look = JSON.parse(readFileSync(fileURLToPath(new URL('../kit/look/look.json', import.meta.url)), 'utf8'));
  const have = new Set(names(glbJson(GLB).materials));
  for (const m of look.materials) assert.ok(have.has(m), m);
});

test('the knobs are small machined knobs: knurled, a recessed top, a black slot at noon, on a nut and bushing',
  { skip: NEEDS_NUMPY }, () => {
    const checks = fileURLToPath(new URL('../kit/look/checks/', import.meta.url));
    const r = pyCode(`
import sys; sys.path.insert(0, ${JSON.stringify(checks)})
import numpy as np
from _glb import read_glb, node_points, material_points, world_matrices
doc, binary = read_glb(${JSON.stringify(GLB)})
panel = material_points(doc, binary, "mat_enclosure")[:, 1].max()
for name in ("knob_1", "knob_2"):
    p = node_points(doc, binary, name)
    c = world_matrices(doc)[name][1][:3, 3]
    across = (p[:, 0].max() - p[:, 0].min()) * 1000
    assert 14.0 < across < 16.5, (name, "across", across)
    top = (p[:, 1].max() - panel) * 1000
    assert 18.5 < top < 19.5, (name, "top", top)
    # the knurl: at mid-height the side runs between the grooves' floor and the diamonds' flats
    mid = p[np.abs((p[:, 1] - panel) * 1000 - 12) < 2]
    rad = np.hypot(mid[:, 0] - c[0], mid[:, 2] - c[2]) * 1000
    assert rad.max() - np.percentile(rad, 5) > 0.1, (name, "no knurl", rad.max(), rad.min())
    # the black slot runs across the top from the center to the back (Blender +Y, glTF -Z): 12 o'clock from above
    black = material_points(doc, binary, "mat_black")
    near = black[np.hypot(black[:, 0] - c[0], black[:, 2] - c[2]) < 0.009]
    upper = near[(near[:, 1] - panel) * 1000 > top - 2.5]
    assert len(upper), (name, "no slot on the top")
    assert (upper[:, 2] - c[2] < 1e-4).all(), (name, "the slot isn't toward the back")
    # the pot's hardware under each knob: a nut and a threaded bushing, still, part of the enclosure
    e = node_points(doc, binary, "enclosure")
    under = e[(np.hypot(e[:, 0] - c[0], e[:, 2] - c[2]) < 0.007) & ((e[:, 1] - panel) * 1000 > 0.2)]
    assert len(under) > 100, (name, "no nut or bushing under it", len(under))
`);
    assert.equal(r.status, 0, r.stderr);
  });

test('the toggle is a mini toggle: its ball tops out about 11 mm above the panel, on a nut about 9 mm across',
  { skip: NEEDS_NUMPY }, () => {
    const checks = fileURLToPath(new URL('../kit/look/checks/', import.meta.url));
    const r = pyCode(`
import sys; sys.path.insert(0, ${JSON.stringify(checks)})
import numpy as np
from _glb import read_glb, node_points, material_points, world_matrices
doc, binary = read_glb(${JSON.stringify(GLB)})
panel = material_points(doc, binary, "mat_enclosure")[:, 1].max()
bat = node_points(doc, binary, "toggle_1")
top = (bat[:, 1].max() - panel) * 1000
assert 10.5 < top < 11.5, ("top", top)
ball = (bat[:, 0].max() - bat[:, 0].min()) * 1000
assert ball < 3.0, ("ball across", ball)
c = world_matrices(doc)["toggle_1"][1][:3, 3]
e = node_points(doc, binary, "enclosure")
r = np.hypot(e[:, 0] - c[0], e[:, 2] - c[2]) * 1000
h = (e[:, 1] - panel) * 1000
nut = r[(r < 7) & (h > 0.7) & (h < 2.0)]
assert 8.5 < 2 * nut.max() < 9.5, ("nut across the corners", 2 * nut.max())
`);
    assert.equal(r.status, 0, r.stderr);
  });

test('the footswitch is full size: a cap over 10 mm across, about 16.5 mm up, on hardware no wider than 16.5 mm',
  { skip: NEEDS_NUMPY }, () => {
    const checks = fileURLToPath(new URL('../kit/look/checks/', import.meta.url));
    const r = pyCode(`
import sys; sys.path.insert(0, ${JSON.stringify(checks)})
import numpy as np
from _glb import read_glb, node_points, material_points, world_matrices
doc, binary = read_glb(${JSON.stringify(GLB)})
panel = material_points(doc, binary, "mat_enclosure")[:, 1].max()
cap = node_points(doc, binary, "footswitch_1")
top = (cap[:, 1].max() - panel) * 1000
assert 16.0 < top < 17.0, ("top", top)
across = (cap[:, 0].max() - cap[:, 0].min()) * 1000
assert 10.0 < across < 11.0, ("cap across", across)
c = world_matrices(doc)["footswitch_1"][1][:3, 3]
e = node_points(doc, binary, "enclosure")
r = np.hypot(e[:, 0] - c[0], e[:, 2] - c[2]) * 1000
h = (e[:, 1] - panel) * 1000
base = r[(r < 12) & (h > 0.1)]
assert 2 * base.max() < 16.5, ("hardware across", 2 * base.max())
`);
    assert.equal(r.status, 0, r.stderr);
  });

const BLENDER = ['/Applications/Blender.app/Contents/MacOS/Blender', 'blender']
  .find((b) => spawnSync(b, ['--version'], { encoding: 'utf8' }).status === 0);
test('rebuilding into a folder with a space gives the same parts and materials', { skip: !BLENDER && 'needs Blender',
                                                                                  timeout: 300000 }, () => {
  const out = join(mkdtempSync(join(tmpdir(), 'demo-')), 'with space');
  mkdirSync(out);
  const r = spawnSync(BLENDER, ['-b', '--factory-startup', '-noaudio', '-P', join(DEMO, 'make_enclosure.py'), '--', out],
                      { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr.slice(-2000) + r.stdout.slice(-2000));
  assert.ok(existsSync(join(out, 'enclosure.controls.json')));
  const j = glbJson(join(out, 'enclosure.glb'));
  assert.deepEqual(names(j.nodes), NODES);
  assert.deepEqual(names(j.materials), MATERIALS);
});
