// SPDX-License-Identifier: MIT
// Copyright (c) 2026 conz
// The plugin window (kit/look/plugin-window): the demo pedal in iPlug2's web view, its page loaded from the bundle
// through the kit-look scheme. The real build runs only with IPLUG2_DIR set and KIT_BUILD=1.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync, existsSync, mkdtempSync } from 'node:fs';
import { join, relative, extname, sep } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { resolveImports } from '../lib/imports.mjs';

const LOOK = fileURLToPath(new URL('../kit/look/', import.meta.url));
const PW = join(LOOK, 'plugin-window');
const read = (f) => readFileSync(join(PW, f), 'utf8');
const walk = (d) => readdirSync(d).filter((f) => f !== '.DS_Store' && f !== 'build')
  .flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
const hasCmake = spawnSync('cmake', ['--version']).status === 0;

test('KitPedal has the demo controls\' four parameters, in their order', () => {
  const controls = JSON.parse(readFileSync(join(LOOK, 'demo/out/enclosure.controls.json'), 'utf8')).controls;
  const params = controls.filter((c) => Number.isInteger(c.param)).sort((a, b) => a.param - b.param);
  assert.deepEqual(params.map((c) => c.param), [0, 1, 2, 3]);
  const names = read('KitPedal.h').match(/enum EParams\s*\{([^}]*)\}/)[1].split(',').map((s) => s.trim().split(/\s/)[0]);
  assert.deepEqual(names, ['kLevel', 'kDrive', 'kRange', 'kBypass', 'kNumParams']);
  const inits = [...read('KitPedal.cpp').matchAll(/GetParam\((k\w+)\)->Init\w+\("([^"]+)"/g)].map((m) => [m[1], m[2]]);
  assert.deepEqual(inits, [['kLevel', 'Level'], ['kDrive', 'Drive'], ['kRange', 'Range'], ['kBypass', 'Bypass']]);
  const range = read('KitPedal.cpp').match(/GetParam\(kRange\)->InitEnum\("Range", \d+, \{([^}]*)\}/)[1].split(',');
  assert.equal(range.length, params[2].positions);
});

test('the window is ViewConstants.h\'s size', () => {
  const view = readFileSync(join(LOOK, 'ViewConstants.h'), 'utf8').match(/kWindowW = (\d+), kWindowH = (\d+)/);
  const config = read('config.h');
  assert.equal(config.match(/#define PLUG_WIDTH (\d+)/)[1], view[1]);
  assert.equal(config.match(/#define PLUG_HEIGHT (\d+)/)[1], view[2]);
});

test('the bundle\'s web folder holds the plugin page, the viewer, the look and the studio light it loads', { skip: !hasCmake }, () => {
  const out = join(mkdtempSync(join(tmpdir(), 'web-')), 'with space', 'web');
  const run = spawnSync('cmake', [`-DLOOK=${LOOK}`, `-DOUT=${out}`, '-P', join(PW, 'stage-web.cmake')], { encoding: 'utf8' });
  assert.equal(run.status, 0, run.stderr);
  for (const f of ['index.html', 'viewer/viewer.js', 'viewer/vendor/three/build/three.module.js', 'ViewConstants.h',
    'look.json', 'demo/out/enclosure.glb', 'demo/out/enclosure.controls.json', 'studio/studio_fill.hdr',
    'studio/studio_reflect.hdr']) assert.ok(existsSync(join(out, f)), f);
  const staged = walk(out).map((f) => relative(out, f).split(sep).join('/'));
  assert.deepEqual(staged.filter((f) => /\.py$|__pycache__|studio_room|shots\//.test(f)), []);
  const { missing } = resolveImports([join(out, 'index.html')]);
  assert.deepEqual(missing, []);
});

test('the plugin page is the plugin, starts on the backdrop color and runs the viewer', () => {
  const page = read('web/index.html');
  assert.match(page, /<html lang="en" data-host="plugin">/);
  const [r, g, b] = readFileSync(join(LOOK, 'ViewConstants.h'), 'utf8').match(/kBackdropSRGB\[3\] = \{([^}]*)\}/)[1]
    .split(',').map((v) => Math.round(parseFloat(v) * 255).toString(16).padStart(2, '0'));
  assert.match(page, new RegExp(`background: #${r}${g}${b}`, 'i'));
  assert.match(page, /<script type="module" src="\.\/viewer\/viewer\.js"><\/script>/);
  assert.match(page, /#still \{[^}]*transition: opacity 0\.15s/);
  // iPlug2 sends the parameters as the page loads, before the viewer listens: those calls land on placeholders, and
  // the viewer's hello gets the values again.
  assert.match(page, /<script>window\.SPVFD = window\.SAMFD = window\.SCVFD = window\.SCMFD = \(\) => \{\};<\/script>/);
});

test('the page loads through the kit-look scheme; no plugin-window file names file:// or the network', () => {
  assert.match(read('KitPedal.cpp'), /SetCustomUrlScheme\("kit-look"\)/);
  const hits = walk(PW).filter((f) => extname(f) !== '.md').filter((f) => /file:\/\/|https?:/i.test(readFileSync(f, 'utf8')));
  assert.deepEqual(hits.map((f) => relative(PW, f)), []);
});

test('the plugin answers hello with its values and still, keeps each still, and logs each ready time', () => {
  const cpp = read('KitPedal.cpp');
  assert.match(cpp, /type == "hello"[\s\S]*?SendParameterValueFromDelegate\(i, GetParam\(i\)->GetNormalized\(\), true\)[\s\S]*?mStill/);
  assert.match(cpp, /type == "still"\)\s*mStill = /);
  assert.match(cpp, /type == "ready"\)[\s\S]*?mReadyMs\.push_back/);
});

test('build.sh needs IPLUG2_DIR, builds APP and VST3, AU only with --au, and installs nothing', () => {
  const sh = read('build.sh');
  assert.match(sh, /IPLUG2_DIR/);
  assert.match(sh, /--au/);
  assert.doesNotMatch(sh, /Library\/Audio|sudo|\binstall\b|curl|git clone/);
});

const build = process.env.IPLUG2_DIR && process.env.KIT_BUILD === '1';
test('build.sh builds the app and the VST3', { skip: !build && 'set IPLUG2_DIR and KIT_BUILD=1' }, () => {
  const dir = join(mkdtempSync(join(tmpdir(), 'kitpedal-')), 'with space');
  const run = spawnSync('bash', [join(PW, 'build.sh')], { encoding: 'utf8', env: { ...process.env, BUILD_DIR: dir },
                                                         maxBuffer: 64 * 1024 * 1024 });
  assert.equal(run.status, 0, run.stdout.slice(-3000) + run.stderr.slice(-3000));
  assert.ok(existsSync(join(dir, 'out/KitPedal.app')), 'app');
  assert.ok(existsSync(join(dir, 'out/KitPedal.vst3')), 'vst3');
  assert.ok(existsSync(join(dir, 'out/KitPedal.app/Contents/Resources/web/viewer/viewer.js')), 'the page in the app');
});

// Plan 2c: a look that names a lighting setup takes that setup's maps into the bundle, and only those.
import { cpSync, writeFileSync } from 'node:fs';
import { NEEDS_NUMPY, py } from './helpers/python.mjs';

const lookWithLight = (light, { made }) => {
  const dir = join(mkdtempSync(join(tmpdir(), 'look-')), 'with space');
  cpSync(LOOK, dir, { recursive: true, filter: (f) => !/plugin-window[\\/]build|studio[\\/]out|__pycache__|shots/.test(relative(LOOK, f)) });
  const look = JSON.parse(readFileSync(join(dir, 'look.json'), 'utf8'));
  writeFileSync(join(dir, 'look.json'), JSON.stringify({ ...look, light }));
  if (made) {
    const r = py([join(dir, 'studio', 'make_studio.py'), '--setup', light]);
    assert.equal(r.status, 0, r.stderr);
  }
  return dir;
};

test('staging a look with a setup copies only that setup\'s maps', { skip: !hasCmake ? 'needs cmake' : NEEDS_NUMPY }, () => {
  const look = lookWithLight('clean-product', { made: true });
  py([join(look, 'studio', 'make_studio.py'), '--setup', 'soft-studio']);   // another setup's maps, not to be staged
  const out = join(mkdtempSync(join(tmpdir(), 'web-')), 'web');
  const run = spawnSync('cmake', [`-DLOOK=${look}`, `-DOUT=${out}`, '-P', join(PW, 'stage-web.cmake')], { encoding: 'utf8' });
  assert.equal(run.status, 0, run.stderr);
  const staged = walk(out).map((f) => relative(out, f).split(sep).join('/'));
  for (const f of ['studio/out/clean-product/studio_fill.hdr', 'studio/out/clean-product/studio_reflect.hdr',
    'studio/setups/clean-product.json', 'studio/setups/index.json']) assert.ok(staged.includes(f), f);
  assert.deepEqual(staged.filter((f) => /studio\/out\/(?!clean-product\/)/.test(f) || /setups\/(?!clean-product|index)/.test(f)), []);
});

test('staging stops when the setup\'s maps aren\'t made, and says the command', { skip: !hasCmake && 'needs cmake' }, () => {
  const look = lookWithLight('clean-product', { made: false });
  const out = join(mkdtempSync(join(tmpdir(), 'web-')), 'web');
  const run = spawnSync('cmake', [`-DLOOK=${look}`, `-DOUT=${out}`, '-P', join(PW, 'stage-web.cmake')], { encoding: 'utf8' });
  assert.notEqual(run.status, 0);
  assert.match(run.stderr, /make_studio\.py --setup clean-product/);
});

test('the demo pedal plays through the engine kit', () => {
  const cpp = read('KitPedal.cpp');
  assert.match(read('KitPedal.h'), /#include "KitEngine\.h"/);
  assert.match(cpp, /mEngine\.process\(/);
  assert.match(cpp, /mEngine\.prepare\(/);
  assert.doesNotMatch(cpp, /tanh/, 'the sound lives in the engine now');
  assert.match(read('KitPedal.h'), /kit::Engine mEngine;/);
  const cmake = read('CMakeLists.txt');
  assert.match(cmake, /KitEngine\.cpp/);
  assert.match(cmake, /engine\/src/);
});

test('the engine\'s control ids match the pedal\'s parameters', () => {
  const engine = readFileSync(join(LOOK, '..', 'engine', 'src', 'KitEngine.h'), 'utf8');
  const controls = engine.match(/enum Control[^{]*\{([^}]*)\}/)[1].split(',').map((s) => s.trim().split(/\s/)[0]);
  const params = read('KitPedal.h').match(/enum EParams\s*\{([^}]*)\}/)[1].split(',').map((s) => s.trim().split(/\s/)[0]);
  assert.deepEqual(controls.slice(0, controls.indexOf('kNumControls')), params.slice(0, params.indexOf('kNumParams')));
});

test('the pedal takes its defaults and ranges from the tuning file, and gives the engine every output channel', () => {
  const cpp = read('KitPedal.cpp');
  assert.match(cpp, /#include "Tuning\.h"/);
  assert.match(cpp, /InitPercentage\("Drive", kit::tuning::kDriveDefaultPct\)/);
  assert.match(cpp, /kit::tuning::kLevelMinDb, kit::tuning::kLevelMaxDb/);
  // In an Audio Unit, OnReset runs before the host connects the channels, so a connected count can still be mono.
  assert.match(cpp, /MaxNChannels\(ERoute::kOutput\)/);
  assert.doesNotMatch(cpp, /NOutChansConnected/);
});
