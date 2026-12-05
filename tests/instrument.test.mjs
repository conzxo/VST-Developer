// SPDX-License-Identifier: MIT
// Copyright (c) 2026 conz
// The keyboard instrument (kit/look/instrument): a whole 49-key instrument rendered in Blender as plates, with a control
// map, and a page that plays it at once.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, mkdtempSync, mkdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { resolveImports } from '../lib/imports.mjs';
import { binaryText } from '../lib/names.mjs';

const DIR = fileURLToPath(new URL('../kit/look/instrument/', import.meta.url));
const PLATES = join(DIR, 'plates');
const PASSES = ['up', 'w0', 'w1', 'b', 'btn'];
const read = (f) => readFileSync(join(DIR, f), 'utf8');
const map = () => JSON.parse(readFileSync(join(PLATES, 'instrument.json'), 'utf8'));
const pngSize = (f) => { const b = readFileSync(f); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };

function counts(m) {
  return { keys: m.keys.length, white: m.keys.filter((k) => k.kind !== 'b').length,
           black: m.keys.filter((k) => k.kind === 'b').length, knobs: m.knobs.length,
           buttons: Object.keys(m.buttons).length };
}

test('the map has 49 keys (29 white, 20 black), 28 knobs and 7 buttons', () => {
  assert.deepEqual(counts(map()), { keys: 49, white: 29, black: 20, knobs: 28, buttons: 7 });
  assert.deepEqual(map().keys.map((k) => k.midi), Array.from({ length: 49 }, (_, i) => 48 + i));
});

test('every knob, button, LED, screen corner and key point lies on the plate', () => {
  const m = map();
  const [w, h] = m.plate;
  const pts = [...m.knobs.flatMap((k) => [k.c, k.b]),
               ...Object.values(m.buttons).flatMap((b) => [b.tl, b.br, ...(b.led ? [b.led] : [])]),
               ...m.lcd, ...m.keys.flatMap((k) => k.poly)];
  const off = pts.filter(([x, y]) => !(x >= 0 && x <= w && y >= 0 && y <= h));
  assert.deepEqual(off, []);
  for (const k of m.knobs) assert.ok(k.rx > 0 && k.ry > 0 && k.bx > 0 && k.by > 0, k.key);
});

test('the five plates are the half-size set, at the map\'s plate size, and carry no text', () => {
  assert.deepEqual(map().plate, [1920, 900]);
  for (const p of PASSES) {
    const f = join(PLATES, `${p}.png`);
    assert.ok(existsSync(f), p);
    assert.deepEqual(pngSize(f), map().plate, p);
    assert.equal(binaryText(f, readFileSync(f)), '', `${p}.png has text chunks`);
  }
});

test('the page plays offline from its own plates folder', () => {
  const page = read('index.html');
  assert.deepEqual(resolveImports([join(DIR, 'index.html')]).missing, []);
  assert.match(page, /fetch\("plates\/instrument\.json"\)/);
  assert.match(page, /"plates\/"\s*\+\s*p\s*\+\s*"\.png"/);
  assert.doesNotMatch(page, /https?:|Date\.now\(\)/);
});

test('the Blender script reads its settings from KIT_ variables and fonts from KIT_FONT_DIR', () => {
  const py = read('make_instrument.py');
  for (const v of ['KIT_PCT', 'KIT_SAMPLES', 'KIT_CROP', 'KIT_LOOK', 'KIT_EXP', 'KIT_MAP_ONLY', 'KIT_FONT_DIR']) {
    assert.match(py, new RegExp(`os\\.environ\\.get\\("${v}"`), v);
  }
  assert.equal((py.match(/\/System\/Library\/Fonts/g) ?? []).length, 1, 'the system fonts folder only as the default');
  assert.match(py, /use_stamp/, 'no render metadata written into the plates');
});

test('render.sh renders the five passes, at half size and 24 samples with --half, and installs nothing', () => {
  const sh = read('render.sh');
  assert.match(sh, /--half/);
  assert.match(sh, /KIT_PCT=50/);
  assert.match(sh, /KIT_SAMPLES=24/);
  assert.match(sh, /for p in up w0 w1 b btn/);
  assert.doesNotMatch(sh, /sudo|\binstall\b|curl|brew/);
});

const BLENDER = ['/Applications/Blender.app/Contents/MacOS/Blender', 'blender']
  .find((b) => spawnSync(b, ['--version'], { encoding: 'utf8' }).status === 0);
test('the map alone, into a folder with a space, matches the shipped one', { skip: !BLENDER && 'needs Blender',
                                                                             timeout: 300000 }, () => {
  const out = join(mkdtempSync(join(tmpdir(), 'inst-')), 'with space');
  mkdirSync(out);
  const r = spawnSync(BLENDER, ['-b', '--factory-startup', '-noaudio', '-P', join(DIR, 'make_instrument.py'), '--', out],
                      { encoding: 'utf8', env: { ...process.env, KIT_MAP_ONLY: '1', KIT_PCT: '50' } });
  assert.equal(r.status, 0, r.stderr.slice(-2000) + r.stdout.slice(-2000));
  const made = JSON.parse(readFileSync(join(out, 'instrument.json'), 'utf8'));
  assert.deepEqual(counts(made), counts(map()));
  assert.deepEqual(made, map());
});
