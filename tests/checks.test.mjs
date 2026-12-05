// SPDX-License-Identifier: MIT
// Copyright (c) 2026 conz
// The model and image checks: one line per item, pass or fail; exit 0 all pass, 1 any fail, 2 bad arguments.
// The fixtures are made here, small, in a folder with a space in its name.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { NEEDS_NUMPY, py, pyCode } from './helpers/python.mjs';

const CHECKS = fileURLToPath(new URL('../kit/look/checks/', import.meta.url));
const GLB = fileURLToPath(new URL('../kit/look/demo/out/enclosure.glb', import.meta.url));
const dir = join(mkdtempSync(join(tmpdir(), 'checks-')), 'with space');
mkdirSync(dir, { recursive: true });
const at = (f) => join(dir, f);
const json = (f, v) => { writeFileSync(at(f), JSON.stringify(v)); return at(f); };
const run = (check, ...args) => py([join(CHECKS, check), ...args]);
const lines = (r) => r.stdout.trim().split('\n');

// Draws the fixtures with Pillow: a disc on transparency, the same disc moved, a photo-like disc on grey,
// a grey field with and without a dark ring, and flat color fields.
const made = NEEDS_NUMPY ? null : pyCode(`
import numpy as np
from PIL import Image
d = ${JSON.stringify(dir)}
yy, xx = np.mgrid[0:64, 0:64]
def disc(cx, cy, r): return (xx - cx) ** 2 + (yy - cy) ** 2 <= r * r
def rgba(mask):
    a = np.zeros((64, 64, 4), np.uint8); a[mask] = (40, 40, 40, 255); return a
Image.fromarray(rgba(disc(32, 32, 14))).save(d + '/disc.png')
Image.fromarray(rgba(disc(32, 32, 14))).save(d + '/disc again.png')
Image.fromarray(rgba(disc(40, 32, 14))).save(d + '/disc moved.png')
Image.fromarray(np.zeros((32, 32, 4), np.uint8)).save(d + '/small.png')
photo = np.full((64, 64, 3), 220, np.uint8); photo[disc(32, 32, 14)] = 60
Image.fromarray(photo).save(d + '/photo.png')
grey = np.full((64, 64, 3), 150, np.uint8)
Image.fromarray(grey).save(d + '/even.png')
ring = grey.copy(); r2 = (xx - 32) ** 2 + (yy - 32) ** 2; ring[(r2 >= 10 ** 2) & (r2 < 14 ** 2)] = 60
Image.fromarray(ring).save(d + '/ring.png')
Image.fromarray(np.full((16, 16, 3), (120, 140, 160), np.uint8)).save(d + '/blue.png')
Image.fromarray(np.full((16, 16, 3), (120, 140, 160), np.uint8)).save(d + '/blue again.png')
Image.fromarray(np.full((16, 16, 3), (130, 140, 160), np.uint8)).save(d + '/blue warmer.png')
`);
const skip = NEEDS_NUMPY;

test('the fixtures were made', { skip }, () => assert.equal(made.status, 0, made.stderr));

test('iou: the same silhouette passes at 1.0000, a moved one fails with its value', { skip }, () => {
  const same = run('iou.py', at('disc.png'), at('disc again.png'));
  assert.equal(same.status, 0, same.stderr);
  assert.match(same.stdout, /^pass .*1\.0000 \(min 0\.97\)$/m);
  const moved = run('iou.py', at('disc.png'), at('disc moved.png'));
  assert.equal(moved.status, 1, moved.stderr);
  assert.match(moved.stdout, /^fail .*0\.\d{4} \(min 0\.97\)$/m);
  assert.equal(run('iou.py', at('disc.png'), at('disc moved.png'), '--min', '0.4').status, 0);
});

test('iou: a photo with no alpha needs --mask-luma, and then reads its silhouette', { skip }, () => {
  const bare = run('iou.py', at('photo.png'), at('disc.png'));
  assert.equal(bare.status, 2);
  assert.match(bare.stderr, /--mask-luma/);
  const masked = run('iou.py', at('photo.png'), at('disc.png'), '--mask-luma', '0.2');
  assert.equal(masked.status, 0, masked.stdout + masked.stderr);
});

test('iou: images of different sizes are a bad argument', { skip }, () => {
  const r = run('iou.py', at('disc.png'), at('small.png'));
  assert.equal(r.status, 2);
  assert.match(r.stderr, /size/);
});

const measured = {
  angled: { mat_a: { median: 0.5, p10: 0.4, p90: 0.6, pixels: 900 }, mat_b: { median: 0.3, p10: 0.2, p90: 0.4, pixels: 80 } },
  top: { mat_a: { median: 0.52, p10: 0.4, p90: 0.6, pixels: 700 }, mat_b: null },
  side: {}, back: {},
};

test('luminance: medians within the tolerance pass; a material with no target is listed, not failed', { skip }, () => {
  const r = run('luminance.py', json('measured.json', measured), json('targets.json', { mat_a: 0.5 }));
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.ok(lines(r).includes('pass angled mat_a 0.500 (target 0.500 ± 0.040)'), r.stdout);
  assert.ok(lines(r).includes('pass top mat_a 0.520 (target 0.500 ± 0.040)'), r.stdout);
  assert.match(r.stdout, /^note angled mat_b 0\.300 has no target$/m);
});

test('luminance: a per-view target outside the tolerance fails with its line', { skip }, () => {
  const r = run('luminance.py', at('measured.json'), json('per-view.json', { mat_a: { angled: 0.6 } }));
  assert.equal(r.status, 1);
  assert.ok(lines(r).includes('fail angled mat_a 0.500 (target 0.600 ± 0.040)'), r.stdout);
  assert.equal(run('luminance.py', at('measured.json'), at('per-view.json'), '--tol', '0.1').status, 0);
});

const tops = { knob_1: 19.0, toggle_1: 11.0, led_1: 2.3, footswitch_1: 16.6, mat_knob_top: 19.0, mat_led_funnel: 2.0 };

test('heights: the demo enclosure matches its own measurements, part by part and material by material', { skip }, () => {
  const r = run('heights.py', GLB, json('tops.json', { tops }));
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.equal(lines(r).length, Object.keys(tops).length, r.stdout);
  assert.ok(lines(r).includes('pass knob_1 19.00 mm (target 19.00 ± 0.20)'), r.stdout);
});

test('heights: a part a millimeter off fails; a name the model lacks is a bad argument', { skip }, () => {
  const off = run('heights.py', GLB, json('off.json', { tops: { ...tops, knob_1: 20.0 } }));
  assert.equal(off.status, 1);
  assert.ok(lines(off).includes('fail knob_1 19.00 mm (target 20.00 ± 0.20)'), off.stdout);
  const missing = run('heights.py', GLB, json('missing.json', { tops: { knob_9: 1 } }));
  assert.equal(missing.status, 2);
  assert.match(missing.stderr, /knob_9/);
});

test('rings: an even field passes; a dark ring around a switch fails', { skip }, () => {
  const rings = json('rings.json', [{ name: 'toggle_1', x: 32, y: 32, r: 10, w: 4 }]);
  const even = run('rings.py', at('even.png'), rings);
  assert.equal(even.status, 0, even.stdout + even.stderr);
  assert.ok(lines(even).includes('pass toggle_1 1.000 (min 0.85)'), even.stdout);
  const dark = run('rings.py', at('ring.png'), rings);
  assert.equal(dark.status, 1);
  assert.match(dark.stdout, /^fail toggle_1 0\.\d{3} \(min 0\.85\)$/m);
});

test('face_color: the same color passes at 0.00; a warmer one fails with its distance', { skip }, () => {
  const regions = json('regions.json', [{ name: 'face', box: [2, 2, 8, 8] }]);
  const same = run('face_color.py', at('blue.png'), at('blue again.png'), regions);
  assert.equal(same.status, 0, same.stdout + same.stderr);
  assert.ok(lines(same).includes('pass face 0.00 (max 2.00)'), same.stdout);
  const warm = run('face_color.py', at('blue.png'), at('blue warmer.png'), regions);
  assert.equal(warm.status, 1);
  assert.match(warm.stdout, /^fail face \d+\.\d\d \(max 2\.00\)$/m);
});

test('CIEDE2000 gives the published values for the standard test pairs', { skip }, () => {
  const r = pyCode(`
import sys; sys.path.insert(0, ${JSON.stringify(CHECKS)})
from _img import ciede2000
pairs = [((50, 2.6772, -79.7751), (50, 0, -82.7485), 2.0425),
         ((50, 0, 0), (50, -1, 2), 2.3669),
         ((50, 2.5, 0), (73, 25, -18), 27.1492),
         ((60.2574, -34.0099, 36.2677), (60.4626, -34.1751, 39.4387), 1.2644),
         ((22.7233, 20.0904, -46.6940), (23.0331, 14.9730, -42.5619), 2.0373)]
for a, b, want in pairs: assert abs(ciede2000(a, b) - want) < 1e-4, (a, b, ciede2000(a, b), want)
`);
  assert.equal(r.status, 0, r.stderr);
});

test('bad arguments: each check exits 2 with a plain message and no traceback', { skip }, () => {
  for (const check of ['iou.py', 'luminance.py', 'heights.py', 'rings.py', 'face_color.py']) {
    for (const args of [[], [at('nope.png'), at('nope.json'), at('nope.json')]]) {
      const r = run(check, ...args);
      assert.equal(r.status, 2, `${check} ${args.length}: ${r.stdout}${r.stderr}`);
      assert.doesNotMatch(r.stderr, /Traceback/, check);
      assert.match(r.stderr, new RegExp(`^(usage: ${check}|${check}: )`), check);
    }
  }
  const broken = json('broken.json', null);
  writeFileSync(broken, '{ not json');
  const r = run('luminance.py', broken, at('targets.json'));
  assert.equal(r.status, 2);
  assert.doesNotMatch(r.stderr, /Traceback/);
});
