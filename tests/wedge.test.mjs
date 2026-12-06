// SPDX-License-Identifier: MIT
// Copyright (c) 2026 conz
// The wedge pedal: a wide face sloping up to a tall back, thin matte black cheeks flush with it, and the kit's own
// parts (a ribbed knob with a metal cap, a paddle switch, a rubber footswitch in a chrome ring, a light-pipe LED).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync, existsSync, mkdtempSync, mkdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { NEEDS_NUMPY, pyCode } from './helpers/python.mjs';

const WEDGE = fileURLToPath(new URL('../kit/look/wedge/', import.meta.url));
const CHECKS = fileURLToPath(new URL('../kit/look/checks/', import.meta.url));
const GLB = join(WEDGE, 'out', 'wedge.glb');
const range = (n, p) => Array.from({ length: n }, (_, i) => `${p}_${i + 1}`);
const NODES = ['enclosure', ...range(2, 'footswitch'), ...range(9, 'knob'), ...range(2, 'led'), ...range(6, 'toggle')]
  .sort();
const MATERIALS = ['mat_black', 'mat_cheek', 'mat_chrome', 'mat_dip', 'mat_dip_slider', 'mat_enclosure', 'mat_knob_body',
                   'mat_knob_cap', 'mat_led', 'mat_led_ring', 'mat_lever', 'mat_rubber'];
const TILT = Math.atan(30 / 164);           // the face's slope: 30 mm up over 164 mm of depth

function glbJson(file) {
  const b = readFileSync(file);
  assert.equal(b.readUInt32LE(0), 0x46546c67, 'not a GLB');
  const len = b.readUInt32LE(12);
  return JSON.parse(b.subarray(20, 20 + len).toString('utf8'));
}
const names = (list) => (list ?? []).map((x) => x.name).sort();
const python = (body) => {
  const r = pyCode(`
import sys; sys.path.insert(0, ${JSON.stringify(CHECKS)})
import numpy as np
from _glb import read_glb, node_points, material_points, world_matrices
doc, binary = read_glb(${JSON.stringify(GLB)})
${body}`);
  assert.equal(r.status, 0, r.stderr);
};

test('the wedge has exactly the expected parts and materials, in a file under 2 MB', () => {
  const j = glbJson(GLB);
  assert.deepEqual(names(j.nodes), NODES);
  assert.deepEqual(names(j.materials), MATERIALS);
  assert.ok(statSync(GLB).size < 2 * 1024 * 1024, `${statSync(GLB).size} bytes`);
});

test('the controls: 9 knobs, six 3-way switches, 2 footswitches, an LED following each footswitch', () => {
  const nodes = new Set(names(glbJson(GLB).nodes));
  const { controls } = JSON.parse(readFileSync(join(WEDGE, 'out', 'wedge.controls.json'), 'utf8'));
  for (const c of controls) assert.ok(nodes.has(c.node), c.node);
  const by = (kind) => controls.filter((c) => c.kind === kind);
  assert.deepEqual(by('knob').map((c) => c.param), [0, 1, 2, 3, 4, 5, 6, 7, 8]);
  assert.deepEqual(by('toggle').map((c) => [c.param, c.positions]), [9, 10, 11, 12, 13, 14].map((p) => [p, 3]));
  assert.deepEqual(by('footswitch').map((c) => c.param), [15, 16]);
  assert.deepEqual(by('led').map((c) => [c.id, c.follows]), [['led_1', 'footswitch_1'], ['led_2', 'footswitch_2']]);
});

test('every movable part rests at the face\'s tilt about X and nothing else, so the viewer turns it across the face',
  () => {
    const want = [Math.sin(TILT / 2), 0, 0, Math.cos(TILT / 2)].map((v) => Math.round(v * 1e4) / 1e4);
    for (const n of glbJson(GLB).nodes) {
      if (n.name === 'enclosure') continue;
      assert.deepEqual((n.rotation ?? [0, 0, 0, 1]).map((v) => Math.round(v * 1e4) / 1e4), want, n.name);
    }
  });

test('look.json points at the model and measures only materials it has', () => {
  const look = JSON.parse(readFileSync(join(WEDGE, 'look.json'), 'utf8'));
  assert.equal(look.model, 'out/wedge.glb');
  assert.equal(look.controls, 'out/wedge.controls.json');
  const have = new Set(names(glbJson(GLB).materials));
  for (const m of look.materials) assert.ok(have.has(m), m);
});

test('the cheeks are thin, matte black and not metal', () => {
  const m = glbJson(GLB).materials.find((x) => x.name === 'mat_cheek').pbrMetallicRoughness;
  assert.ok((m.roughnessFactor ?? 1) >= 0.8, `roughness ${m.roughnessFactor}`);
  assert.ok((m.metallicFactor ?? 1) < 0.05, `metallic ${m.metallicFactor}`);
  assert.ok(Math.max(...m.baseColorFactor.slice(0, 3)) < 0.02, 'not black');
});

test('the body is a wedge: 30 mm taller at the back, the cheeks 2.5 mm thick and flush with the face',
  { skip: NEEDS_NUMPY }, () => python(`
e = material_points(doc, binary, "mat_enclosure") * 1000
ch = material_points(doc, binary, "mat_cheek") * 1000
front, back = e[:, 2].max(), e[:, 2].min()                     # glTF +Z is toward the player
near = lambda p, z: p[np.abs(p[:, 2] - z) < 3]
rise = near(e, back + 6)[:, 1].max() - near(e, front - 6)[:, 1].max()
assert abs(rise - 30 * (164 - 12) / 164) < 0.6, ("rise over the measured span", rise)
for z in (front - 6, back + 6):
    d = near(ch, z)[:, 1].max() - near(e, z)[:, 1].max()
    assert abs(d) < 0.3, ("cheek top vs face", z, d)
right = ch[ch[:, 0] > 0]
t = right[:, 0].max() - right[:, 0].min()
assert abs(t - 2.5) < 0.2, ("cheek thickness", t)
assert abs(right[:, 0].min() - e[:, 0].max()) < 0.05, ("cheek against the side", right[:, 0].min(), e[:, 0].max())
`));

test('the knob is the kit\'s own: ribbed matte black sides, a metal cap with a groove at noon', { skip: NEEDS_NUMPY },
  () => python(`
mats = {m["name"]: m["pbrMetallicRoughness"] for m in doc["materials"]}
assert mats["mat_knob_cap"].get("metallicFactor", 1) > 0.9, "the cap isn't metal"
assert mats["mat_knob_body"].get("metallicFactor", 1) < 0.1, "the body is metal"
for name in ("knob_1", "knob_5", "knob_9"):
    w = world_matrices(doc)[name][1]
    inv = np.linalg.inv(w)
    p = node_points(doc, binary, name)
    q = (np.c_[p, np.ones(len(p))] @ inv.T)[:, :3] * 1000          # the knob's own frame: +Y its axis, +Z the player
    across = q[:, 0].max() - q[:, 0].min()
    assert 15.5 < across < 16.5, (name, "across", across)
    mid = q[np.abs(q[:, 1] - 10) < 2.5]
    rad = np.hypot(mid[:, 0], mid[:, 2])
    side = rad[rad > 7]
    assert side.max() - side.min() > 0.15, (name, "no ribs", side.max(), side.min())
    top = q[:, 1].max()
    assert 16 < top < 18, (name, "height", top)
black = material_points(doc, binary, "mat_black")
w = world_matrices(doc)["knob_1"][1]
q = (np.c_[black, np.ones(len(black))] @ np.linalg.inv(w).T)[:, :3] * 1000
groove = q[(np.hypot(q[:, 0], q[:, 2]) < 6.5) & (q[:, 1] > 15)]
assert len(groove), "no groove in the cap"
assert (groove[:, 2] < 0.05).all() and np.abs(groove[:, 0]).max() < 0.6, "the groove isn't a line toward the back"
`));

test('the switch is a short paddle lever, the footswitch rubber in a chrome ring, the LED nearly flush',
  { skip: NEEDS_NUMPY }, () => python(`
def local(name, pts):
    w = world_matrices(doc)[name][1]
    return (np.c_[pts, np.ones(len(pts))] @ np.linalg.inv(w).T)[:, :3] * 1000
face = lambda name: local(name, np.zeros((1, 3)))[0, 1]       # how far the part's origin sits above its own mount
lev = local("toggle_1", node_points(doc, binary, "toggle_1"))
tip = lev[lev[:, 1] > lev[:, 1].max() - 2]
wide, thick = np.ptp(tip[:, 0]), np.ptp(tip[:, 2])
assert wide >= 2 * thick, ("not a paddle", wide, thick)
fs_r = local("footswitch_1", material_points(doc, binary, "mat_rubber"))
fs_r = fs_r[np.hypot(fs_r[:, 0], fs_r[:, 2]) < 9]                # this footswitch's rubber, not the other's
assert len(fs_r), "no rubber"
fs_c = local("footswitch_1", material_points(doc, binary, "mat_chrome"))
fs_c = fs_c[np.hypot(fs_c[:, 0], fs_c[:, 2]) < 9]
assert np.hypot(fs_r[:, 0], fs_r[:, 2]).max() < np.hypot(fs_c[:, 0], fs_c[:, 2]).max(), "the rubber isn't inside the ring"
led = local("led_1", node_points(doc, binary, "led_1"))
assert led[:, 1].max() < 1.2, ("the LED stands proud", led[:, 1].max())
`));

const BLENDER = ['/Applications/Blender.app/Contents/MacOS/Blender', 'blender']
  .find((b) => spawnSync(b, ['--version'], { encoding: 'utf8' }).status === 0);
test('rebuilding into a folder with a space gives the same parts and materials', { skip: !BLENDER && 'needs Blender',
                                                                                  timeout: 300000 }, () => {
  const out = join(mkdtempSync(join(tmpdir(), 'wedge-')), 'with space');
  mkdirSync(out);
  const r = spawnSync(BLENDER, ['-b', '--factory-startup', '-noaudio', '-P', join(WEDGE, 'make_wedge.py'), '--', out],
                      { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr.slice(-2000) + r.stdout.slice(-2000));
  assert.ok(existsSync(join(out, 'wedge.controls.json')));
  const j = glbJson(join(out, 'wedge.glb'));
  assert.deepEqual(names(j.nodes), NODES);
  assert.deepEqual(names(j.materials), MATERIALS);
});
