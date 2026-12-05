import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { NEEDS_NUMPY, py, pyCode } from './helpers/python.mjs';

// The tiling maps the finishes and screens use (kit/look/maps/), made by make_maps.py: generated, never downloaded.
const look = fileURLToPath(new URL('../kit/look', import.meta.url));
const make = join(look, 'make_maps.py');
const TILING = ['brushed', 'blasted', 'stipple', 'grain', 'wood', 'wood_n', 'grid_lcd', 'grid_oled', 'mesh_vfd'];
const ALL = [...TILING, 'halo'];
const tmp = () => {
  const d = join(mkdtempSync(join(tmpdir(), 'maps-')), 'with space');
  mkdirSync(d, { recursive: true });
  return d;
};
const made = () => {
  const out = tmp();
  const r = py([make, '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  return out;
};
const stats = (dir) => {
  const r = pyCode(`
import json, numpy as np
from PIL import Image
out = {}
for n in ${JSON.stringify(ALL)}:
    a = np.asarray(Image.open(${JSON.stringify(dir)} + '/' + n + '.png'), float)
    if a.ndim == 2: a = a[..., None]
    cols = np.abs(np.diff(a, axis=1)).mean(axis=(0, 2)); rows = np.abs(np.diff(a, axis=0)).mean(axis=(1, 2))
    out[n] = {'w': a.shape[1], 'h': a.shape[0],
              'seam_x': float(np.abs(a[:, 0] - a[:, -1]).mean()), 'step_x': float(cols.max()),
              'seam_y': float(np.abs(a[0] - a[-1]).mean()), 'step_y': float(rows.max()),
              'energy_x': float((np.diff(a, axis=1) ** 2).mean()), 'energy_y': float((np.diff(a, axis=0) ** 2).mean())}
print(json.dumps(out))`);
  assert.equal(r.status, 0, r.stderr);
  return JSON.parse(r.stdout);
};

test('make_maps writes every map at its size', { skip: NEEDS_NUMPY }, () => {
  const s = stats(made());
  for (const n of TILING) assert.deepEqual([s[n].w, s[n].h], [512, 512], n);
  assert.deepEqual([s.halo.w, s.halo.h], [128, 128]);
});

test('the tiling maps tile without a seam', { skip: NEEDS_NUMPY }, () => {
  const s = stats(made());
  for (const n of TILING) {
    assert.ok(s[n].seam_x <= s[n].step_x, `${n}: left to right ${s[n].seam_x}, columns ${s[n].step_x}`);
    assert.ok(s[n].seam_y <= s[n].step_y, `${n}: top to bottom ${s[n].seam_y}, rows ${s[n].step_y}`);
  }
});

test('brushed streaks run along X', { skip: NEEDS_NUMPY }, () => {
  const b = stats(made()).brushed;
  assert.ok(b.energy_x * 5 <= b.energy_y, `along X ${b.energy_x}, along Y ${b.energy_y}`);
});

test('make_maps is deterministic, and the checked-in maps are a fresh run', { skip: NEEDS_NUMPY }, () => {
  const [a, b] = [made(), made()];
  for (const n of ALL) {
    const fresh = readFileSync(join(a, `${n}.png`));
    assert.ok(fresh.equals(readFileSync(join(b, `${n}.png`))), `${n}: two runs differ`);
    assert.ok(fresh.equals(readFileSync(join(look, 'maps', `${n}.png`))), `${n}: maps/ is stale`);
  }
});

test('every finish map is a made map', () => {
  const F = JSON.parse(readFileSync(join(look, 'finishes.json'), 'utf8'));
  for (const [name, f] of Object.entries(F.finishes)) if (f.map) assert.ok(ALL.includes(f.map), `${name}: ${f.map}`);
});

test('the brushing is fine: brushed.png tilts its normals gently', { skip: NEEDS_NUMPY }, () => {
  // At the first strength (6) the grain read as stripes and speckle in the viewer; about 0.9 reads as fine brushing.
  const r = pyCode(`
import numpy as np
from PIL import Image
n = np.asarray(Image.open(${JSON.stringify(join(look, 'maps', 'brushed.png'))}), float) / 255 * 2 - 1
print(float(np.percentile(np.abs(n[..., 1]), 99)))`);
  assert.equal(r.status, 0, r.stderr);
  assert.ok(Number(r.stdout) <= 0.4, `the steepest 1% tilt ${r.stdout}`); // strength 6 tilts about 0.9
});

test('blasted grain has no direction and tilts gently', { skip: NEEDS_NUMPY }, () => {
  const b = stats(made()).blasted;
  const ratio = b.energy_x / b.energy_y;
  assert.ok(ratio > 0.8 && ratio < 1.25, `along X over along Y ${ratio}`);
  const r = pyCode(`
import numpy as np
from PIL import Image
n = np.asarray(Image.open(${JSON.stringify(join(look, 'maps', 'blasted.png'))}), float) / 255 * 2 - 1
print(float(np.percentile(np.abs(n[..., :2]), 99)))`);
  assert.equal(r.status, 0, r.stderr);
  assert.ok(Number(r.stdout) <= 0.4, `the steepest 1% tilt ${r.stdout}`);
});
