import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative, extname, sep } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { addLookKit, KIT_LOOK } from '../lib/kit.mjs';

const cli = fileURLToPath(new URL('../bin/add-look-kit.mjs', import.meta.url));
// build/ is plugin-window/build.sh's output, not the kit's.
// build/ and studio/out/ are made on the user's machine and git-ignored: not part of the kit as shipped.
const walk = (d) => readdirSync(d).filter((f) => f !== '.DS_Store' && f !== 'build' && !(f === 'out' && d.endsWith('studio')))
  .flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
const rel = (f) => relative(KIT_LOOK, f).split(sep).join('/');
const isBinary = (f) => readFileSync(f).subarray(0, 8192).includes(0);

const fakeKit = () => {
  const kit = join(mkdtempSync(join(tmpdir(), 'kit-')), 'with space', 'look');
  for (const d of ['studio', 'viewer', 'checks', 'demo', 'instrument', 'wedge', 'plugin-window']) {
    mkdirSync(join(kit, d), { recursive: true });
    writeFileSync(join(kit, d, 'x.txt'), d);
  }
  for (const f of ['README.md', 'THIRD-PARTY.md', 'ViewConstants.h', 'constants.py', 'look.json']) writeFileSync(join(kit, f), f);
  return kit;
};
const project = () => {
  const dir = join(mkdtempSync(join(tmpdir(), 'proj-')), 'with space', 'MyVerb');
  mkdirSync(dir, { recursive: true });
  return dir;
};

test('the look kit goes into the project look folder, the listed parts only', () => {
  const dir = project();
  const { made } = addLookKit(dir, { kit: fakeKit() });
  assert.deepEqual(made.sort(), ['README.md', 'THIRD-PARTY.md', 'ViewConstants.h', 'checks/x.txt', 'constants.py',
    'look.json', 'studio/x.txt', 'viewer/x.txt']);
  assert.ok(existsSync(join(dir, 'look/studio/x.txt')));
  assert.ok(!existsSync(join(dir, 'look/plugin-window')));
});

test('a demo adds its own folder and nothing of the other', () => {
  const kit = fakeKit();
  const pedal = addLookKit(project(), { kit, demo: 'pedal' }).made;
  assert.ok(pedal.includes('demo/x.txt') && !pedal.some((f) => f.startsWith('instrument/')));
  const keys = addLookKit(project(), { kit, demo: 'keyboard' }).made;
  assert.ok(keys.includes('instrument/x.txt') && !keys.some((f) => f.startsWith('demo/')));
  const wedge = addLookKit(project(), { kit, demo: 'wedge' }).made;
  assert.ok(wedge.includes('wedge/x.txt') && !wedge.some((f) => /^(demo|instrument)\//.test(f)));
});

test('a missing project folder or an unknown demo is a plain error', () => {
  assert.throws(() => addLookKit(join(tmpdir(), 'nope-none-here'), { kit: fakeKit() }), /doesn't exist/);
  assert.throws(() => addLookKit(project(), { kit: fakeKit(), demo: 'drum' }), /pedal, wedge or keyboard/);
});

test('the command line copies, says what it kept, and runs twice safely', () => {
  const dir = project();
  const run = () => spawnSync(process.execPath, [cli, dir, '--demo', 'pedal'], { encoding: 'utf8' });
  const first = run();
  assert.equal(first.status, 0, first.stderr);
  assert.match(first.stdout, /made look\/README\.md/);
  const second = run();
  assert.match(second.stdout, /kept look\/README\.md \(already there\)/);
  assert.match(second.stdout, /^0 made/m);
});

// Guards over the real kit: they hold as later tasks add files.
const kitFiles = () => (existsSync(KIT_LOOK) ? walk(KIT_LOOK) : []);
const vendored = (f) => rel(f).startsWith('viewer/vendor/three/');

test('every kit text file carries the MIT header', () => {
  const missing = kitFiles().filter((f) => !['.json', '.md'].includes(extname(f)) && !vendored(f) && !isBinary(f))
    .filter((f) => {
      const head = readFileSync(f, 'utf8').split('\n').slice(0, 5).join('\n');
      return !(head.includes('SPDX-License-Identifier: MIT') && head.includes('Copyright (c) 2026 conz'));
    }).map(rel);
  assert.deepEqual(missing, []);
});

test('the third-party list names what the kit uses', () => {
  const text = readFileSync(join(KIT_LOOK, 'THIRD-PARTY.md'), 'utf8');
  for (const name of ['three.js', 'Poly Haven', 'iPlug2']) assert.ok(text.includes(name), name);
});

const NETWORK = [
  /\b(?:src|href)\s*=\s*["']https?:\/\//i,
  /\bfrom\s+["']https?:\/\//,
  /\bimport\s*\(?\s*["']https?:\/\//,
  /\bfetch\(\s*["'`]https?:\/\//,
  /\burl\(\s*["']?https?:\/\//i,
  /"[^"\n]*"\s*:\s*"https?:\/\/[^"\n]*\.m?js"/,
];
// three.js's own files are skipped here: a GLTFLoader comment reads "loaded from 'https://...'". They are proved
// offline instead: unchanged from the release (imports.test.mjs, manifest hashes) and reached only through the pages'
// import maps, which resolveImports checks for network targets.
test('no kit runtime file loads anything from the network', () => {
  const hits = kitFiles().filter((f) => extname(f) !== '.md' && !isBinary(f) && !vendored(f))
    .filter((f) => NETWORK.some((re) => re.test(readFileSync(f, 'utf8')))).map(rel);
  assert.deepEqual(hits, []);
});

test('no kit file over 10 MB, the whole kit under 45 MB', () => {
  const sizes = kitFiles().map((f) => [rel(f), statSync(f).size]);
  const big = sizes.filter(([, s]) => s > 10 * 1024 * 1024).map(([f]) => f);
  const total = sizes.reduce((a, [, s]) => a + s, 0);
  console.log(`kit/look: ${sizes.length} files, ${(total / 1024 / 1024).toFixed(1)} MB`);
  assert.deepEqual(big, []);
  assert.ok(total < 45 * 1024 * 1024, `${total} bytes`);
});
