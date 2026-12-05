import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { pyCode } from './helpers/python.mjs';

// The named finishes (kit/look/finishes.json): what each part of a face may be made of, and the light it reads in.
const look = fileURLToPath(new URL('../kit/look', import.meta.url));
const F = JSON.parse(readFileSync(join(look, 'finishes.json'), 'utf8'));
const setups = readdirSync(join(look, 'studio', 'setups')).filter((f) => f !== 'index.json').map((f) => f.replace(/\.json$/, ''));

const PARTS = ['face', 'panel', 'knob-head', 'knob-skirt', 'button', 'button-mask', 'switch', 'switch-bat',
  'slider-head', 'slider-rail', 'keyboard-bed', 'key', 'end-cheek', 'side-panel', 'trim', 'pad'];

const srgb = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
const hexOf = (lin) => '#' + lin.map((c) => Math.round(srgb(c) * 255).toString(16).padStart(2, '0')).join('');
const near = (hex, lin, name) => {
  const want = hexOf(lin);
  for (let i = 1; i < 7; i += 2) {
    const d = Math.abs(parseInt(hex.slice(i, i + 2), 16) - parseInt(want.slice(i, i + 2), 16));
    assert.ok(d <= 1, `${name}: ${hex}, measured ${want}`);
  }
};

test('sixteen finishes in five families', () => {
  assert.deepEqual(Object.keys(F.finishes).sort(), [
    'anodized-aluminum', 'bead-blasted-aluminum', 'brass', 'brushed-aluminum', 'glossy-plastic', 'knurled-metal',
    'lacquered-wood', 'molded-rubber', 'oiled-wood', 'painted-metal', 'piano-gloss', 'polished-chrome',
    'satin-plastic', 'soft-touch-rubber', 'stainless-steel', 'textured-plastic']);
  const count = {};
  for (const f of Object.values(F.finishes)) count[f.family] = (count[f.family] ?? 0) + 1;
  assert.deepEqual(count, { rubber: 2, plastic: 4, metal: 8, wood: 2 });
});

test('every finish lists real parts and real setups', () => {
  assert.deepEqual(F.parts, PARTS);
  for (const [name, f] of Object.entries(F.finishes)) {
    assert.ok(f.parts.length > 0, name);
    for (const p of f.parts) assert.ok(PARTS.includes(p), `${name}: part ${p}`);
    assert.ok(f.best_in.length > 0, name);
    for (const s of f.best_in) assert.ok(setups.includes(s), `${name}: setup ${s}`);
  }
});

test('metals carry measured colors', () => {
  const m = F.finishes;
  near(m['polished-chrome'].color, [0.654, 0.685, 0.701], 'polished-chrome');
  near(m['brushed-aluminum'].color, [0.916, 0.923, 0.924], 'brushed-aluminum');
  near(m['stainless-steel'].color, [0.669, 0.639, 0.598], 'stainless-steel');
  near(m.brass.color, [0.91, 0.778, 0.423], 'brass');
  for (const n of ['polished-chrome', 'brushed-aluminum', 'stainless-steel', 'brass']) {
    assert.equal(m[n].metallic, 1, n);
    assert.match(m[n].source, /physicallybased\.info/, n);
  }
});

test('rubber has sheen, brushed metal has anisotropy, gloss has a coat', () => {
  const m = F.finishes;
  assert.ok(m['soft-touch-rubber'].sheen > 0);
  assert.equal(m['brushed-aluminum'].anisotropy, 0.3); // 0.8 flattened the panel to gray paint in the viewer (Task 8)
  assert.equal(m['brushed-aluminum'].map, 'brushed');
  assert.equal(m['glossy-plastic'].coat, 1);
  // Fitted to the maker's photo of a coarse blasted aluminum panel (0.59 from the top): rough 0.42, a fine grain.
  assert.equal(m['bead-blasted-aluminum'].roughness, 0.42);
  assert.equal(m['bead-blasted-aluminum'].map, 'blasted');
});

test('a finish on a part it does not list names the ones that do', () => {
  const r = pyCode(`
import sys; sys.path.insert(0, ${JSON.stringify(look)})
from finishes import finish, for_part
print(finish('brushed-aluminum', 'face', '#c0c4c8')['color'])
print(','.join(for_part('slider-rail')))
finish('soft-touch-rubber', 'slider-rail')`);
  assert.notEqual(r.status, 0);
  const [color, rail] = r.stdout.trim().split('\n');
  assert.equal(color, '#c0c4c8', 'the user\'s color wins');
  assert.ok(rail.split(',').includes('brushed-aluminum'), rail);
  assert.match(r.stderr, /soft-touch-rubber isn't made for slider-rail\. For slider-rail: .*brushed-aluminum/);
});
