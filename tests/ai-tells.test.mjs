// SPDX-License-Identifier: MIT
// Copyright (c) 2026 conz
// The AI-tells check: each tell a script can see is caught, and its clean twin is not.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { scanTells } from '../kit/look/checks/ai-tells.mjs';

const CLI = fileURLToPath(new URL('../kit/look/checks/ai-tells.mjs', import.meta.url));
const tells = (text, path = 'ui.html', opts) => scanTells([{ path, text }], opts).map((t) => t.tell);
const EM = String.fromCharCode(0x2014);

const CAUGHT = [
  ['em dash', `<p>Warm${EM}and wide</p>`],
  ['arrow stat line', '<p>20.5 GB -> 6.6 GB</p>'],
  ['arrow stat line', '<p>Size 412 MB → 96 MB</p>'],
  ['middle dots', '<p>12 presets · 4 banks</p>'],
  ['middle dots', '<span>Drag to turn · scroll to zoom</span>'],
  ['all-caps stat line', '<div>OUTPUT GAIN 12 DB</div>'],
  ['dice', '<button class="dice">Random</button>'],
  ['dice', '<button>\u{1F3B2}</button>'],
  ['native select', '<select id="mode"><option>A</option></select>'],
  ['neon glow', '.knob { box-shadow: 0 0 12px #00ff66; }'],
  ['neon glow', '.title { text-shadow: 0 0 10px rgb(255, 0, 200); }'],
  ['purple gradient', '.hero { background: linear-gradient(90deg, #7b2ff7, #f107a3); }'],
  ['red dot choice', '.dot { width: 6px; height: 6px; border-radius: 50%; background: #e02020; }'],
  ['filler slogan', '<h1>Unlock your sound</h1>'],
  ['filler slogan', '<p>A seamless workflow</p>'],
  ['filler slogan', '<p>Next-level tone</p>'],
];

for (const [tell, text] of CAUGHT) {
  test(`caught: ${tell} in ${JSON.stringify(text).slice(0, 48)}`, () => assert.ok(tells(text).includes(tell), tells(text)));
}

const CLEAN = [
  '<p>Tape emulation with wow and flutter</p>',
  '<p>Low-cut at 80 Hz, a gentle slope</p>',
  'const angle = (v) -> v * 270; // value -> angle',
  'items.map((x) => x.value) // a -> b',
  '// select the knob under the pointer',
  'const picked = list.select(name);',
  '.knob { box-shadow: 0 2px 6px rgba(0, 0, 0, 0.3); }',
  '.panel { box-shadow: 0 0 24px rgba(0, 0, 0, 0.5); }',
  '.face { background: linear-gradient(180deg, #e8e8e8, #c8c8c8); }',
  '.led { border-radius: 50%; background: #3a3a3a; }',
  '.chip { border-radius: 4px; background: #e02020; }',
  '<div>Output gain 12 dB</div>',
  '<p>Mix: 50 %</p>',
  '<h1>Tape delay</h1>',
];

for (const text of CLEAN) {
  test(`clean: ${JSON.stringify(text).slice(0, 56)}`, () => assert.deepEqual(tells(text, 'ui.js'), []));
}

test('each hit says where: the path, the line and what matched', () => {
  const [hit] = scanTells([{ path: 'a/page.html', text: '<p>ok</p>\n<p>Unlock your sound</p>' }]);
  assert.deepEqual(hit, { path: 'a/page.html', line: 2, tell: 'filler slogan', match: 'Unlock your' });
});

test('an extra pattern is used, as the user adds newly rejected looks', () => {
  const extra = [{ label: 'gold trim', re: /gold-trim/i }];
  assert.deepEqual(tells('<div class="gold-trim"></div>', 'ui.html', { extra }), ['gold trim']);
});

test('the command line reads a folder and the extra JSON, exits 1 on a hit and 0 when clean', () => {
  const dir = join(mkdtempSync(join(tmpdir(), 'tells-')), 'with space');
  mkdirSync(join(dir, 'ui'), { recursive: true });
  writeFileSync(join(dir, 'ui', 'page.html'), '<div class="gold-trim">Tape delay</div>');
  writeFileSync(join(dir, 'ui', 'notes.bin'), 'Unlock your sound');
  writeFileSync(join(dir, 'tells.json'), JSON.stringify([{ label: 'gold trim', pattern: 'gold-trim' }]));
  const plain = spawnSync(process.execPath, [CLI, join(dir, 'ui')], { encoding: 'utf8' });
  assert.equal(plain.status, 0, plain.stdout + plain.stderr);
  const withExtra = spawnSync(process.execPath, [CLI, join(dir, 'ui'), '--extra', join(dir, 'tells.json')],
                              { encoding: 'utf8' });
  assert.equal(withExtra.status, 1);
  assert.match(withExtra.stdout, /page\.html:1 gold trim "gold-trim"/);
  const bad = spawnSync(process.execPath, [CLI, join(dir, 'nope')], { encoding: 'utf8' });
  assert.equal(bad.status, 2);
});

test("the kit's own pages and scripts have no tells", () => {
  const viewer = fileURLToPath(new URL('../kit/look/viewer/', import.meta.url));
  const files = readdirSync(viewer).filter((f) => /\.(html|js)$/.test(f))
    .map((f) => ({ path: `viewer/${f}`, text: readFileSync(join(viewer, f), 'utf8') }));
  assert.ok(files.length >= 5);
  assert.deepEqual(scanTells(files), []);
});
