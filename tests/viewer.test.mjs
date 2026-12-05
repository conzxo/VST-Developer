// SPDX-License-Identifier: MIT
// Copyright (c) 2026 conz
// The viewer's pure parts: the four views' cameras, the controls' feel, the bridge to the plugin, the page's imports.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { VIEWS, viewCamera } from '../kit/look/viewer/views.js';
import { knobDrag, toggleNext, hitTest, faderOffset, keyTip, wheelTurn, stepValue, ledLit } from '../kit/look/viewer/controls.js';
import { readFileSync } from 'node:fs';
import { createBridge, JSON_TAG } from '../kit/look/viewer/bridge.js';
import { resolveImports } from '../lib/imports.mjs';

const close = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) < eps, `${a} vs ${b}`);
const sub = (a, b) => a.map((v, i) => v - b[i]);
const len = (a) => Math.hypot(...a);
const opts = { fovYDeg: 18, fitMargin: 1.06, center: [0, 0.01, 0], radius: 0.08 };
const fit = 1.06 * 0.08 / Math.sin((9 * Math.PI) / 180);   // the bounding sphere x margin fills the shorter side

test('the four views are the source\'s', () => {
  assert.deepEqual(VIEWS, { top: [0, 1], angled: [35, 1], side: [80, 1], back: [84, -1] });
});

test('top looks straight down with the back at the top of the frame', () => {
  const c = viewCamera('top', opts);
  assert.deepEqual(c.target, [0, 0.01, 0]);
  const d = sub(c.position, c.target);
  close(d[0], 0); close(d[2], 0); close(d[1], fit);
  close(c.up[2], -1);
});

test('every view stands the fit distance away; angled and side in front, back behind', () => {
  for (const name of Object.keys(VIEWS)) close(len(sub(viewCamera(name, opts).position, opts.center)), fit);
  assert.ok(viewCamera('angled', opts).position[2] > 0);
  assert.ok(viewCamera('side', opts).position[2] > viewCamera('angled', opts).position[2]);
  assert.ok(viewCamera('back', opts).position[2] < 0);
  close(viewCamera('angled', opts).position[1] - 0.01, fit * Math.cos((35 * Math.PI) / 180));
});

test('a wide window fits the height; a tall one fits the width', () => {
  close(len(sub(viewCamera('top', { ...opts, aspect: 1.6 }).position, opts.center)), fit);
  const tall = 1.06 * 0.08 / Math.sin(Math.atan(0.5 * Math.tan((9 * Math.PI) / 180)));
  close(len(sub(viewCamera('top', { ...opts, aspect: 0.5 }).position, opts.center)), tall);
});

test('an unknown view is an error that names the four', () => {
  assert.throws(() => viewCamera('front', opts), /top, angled, side, back/);
});

const feel = { perPt: 0.9 / 127, fineFactor: 0.1 };
test('a knob turns up with a drag up, stops at 0 and 1, and fine moves a tenth', () => {
  assert.equal(knobDrag(0.5, 100, { ...feel, fine: false }), 1);
  assert.equal(knobDrag(0.5, -100, { ...feel, fine: false }), 0);
  close(knobDrag(0.5, 10, { ...feel, fine: false }) - 0.5, 10 * 0.9 / 127);
  close(knobDrag(0.5, 10, { ...feel, fine: true }) - 0.5, 0.9 / 127);
});

test('a toggle steps one position a click and wraps back from the last', () => {
  assert.equal(toggleNext(0, 2), 1);
  assert.equal(toggleNext(1, 2), 0);
  assert.equal(toggleNext(1, 3), 2);
  assert.equal(toggleNext(2, 3), 0);
});

test('a fader at 0.5 rests where it was built; 0 and 1 are half its travel down and up', () => {
  assert.equal(faderOffset(0.5, 0.038), 0);
  close(faderOffset(0, 0.038), -0.019);
  close(faderOffset(1, 0.038), 0.019);
});

test('a key tips down its pressDeg while held, 1 degree if it names none, and rests level', () => {
  close(keyTip(true, 1.4), (1.4 * Math.PI) / 180);
  close(keyTip(true), Math.PI / 180);
  assert.equal(keyTip(false, 1.4), 0);
});

test('the plugin window never turns the model: only the workshop preview does', () => {
  const src = readFileSync(fileURLToPath(new URL('../kit/look/viewer/viewer.js', import.meta.url)), 'utf8');
  assert.match(src, /if \(PLUGIN\) \{[^}]*orbit\.enableRotate = false;[^}]*orbit\.enableZoom = false;/);
  assert.match(src, /if \(PLUGIN\) \{[^}]*lockButton/);
});

test('a click 5 px beside a toggle\'s bat still picks it; a knob is hit only inside it', () => {
  const shown = [{ id: 'knob_1', kind: 'knob', x: 100, y: 100, r: 20 },
                 { id: 'toggle_1', kind: 'toggle', x: 200, y: 100, r: 3 }];
  assert.equal(hitTest(shown, { x: 205, y: 100 }, { toggleHalfWidthPx: 6 }), 'toggle_1');
  assert.equal(hitTest(shown, { x: 205, y: 100 }, { toggleHalfWidthPx: 4 }), null);
  assert.equal(hitTest(shown, { x: 115, y: 100 }, { toggleHalfWidthPx: 6 }), 'knob_1');
  assert.equal(hitTest(shown, { x: 125, y: 100 }, { toggleHalfWidthPx: 6 }), null);
  assert.equal(hitTest([...shown, { id: 'knob_2', kind: 'knob', x: 130, y: 100, r: 20 }], { x: 118, y: 100 },
                       { toggleHalfWidthPx: 6 }), 'knob_2');
});

test('a drag goes to the plugin as BPCFUI, SPVFUI, EPCFUI in order; JSON as SAMFUI in base64', () => {
  const got = [];
  const win = { IPlugSendMsg: (m) => got.push(m) };
  const b = createBridge(win);
  b.send({ type: 'begin', param: 0 });
  b.send({ type: 'param', param: 0, value: 0.75 });
  b.send({ type: 'end', param: 0 });
  b.send({ type: 'ready', ms: 412 });
  assert.deepEqual(got.slice(0, 3).map((m) => m.msg), ['BPCFUI', 'SPVFUI', 'EPCFUI']);
  assert.deepEqual(got[1], { msg: 'SPVFUI', paramIdx: 0, value: 0.75 });
  assert.equal(got[3].msg, 'SAMFUI');
  assert.equal(got[3].msgTag, JSON_TAG);
  assert.deepEqual(JSON.parse(Buffer.from(got[3].data, 'base64').toString('utf8')), { type: 'ready', ms: 412 });
  assert.equal(win.kitSent, undefined);
});

test('with no plugin, sent messages collect in window.kitSent', () => {
  const win = {};
  createBridge(win).send({ type: 'param', param: 2, value: 1 });
  assert.deepEqual(win.kitSent, [{ type: 'param', param: 2, value: 1 }]);
});

test('the plugin\'s SPVFD and SAMFD reach the page as messages, JSON decoded from base64 UTF-8', () => {
  const win = {}, seen = [];
  createBridge(win).onMessage((m) => seen.push(m));
  win.SPVFD(1, 0.25);
  const json = JSON.stringify({ type: 'controls', note: 'Größe' });
  win.SAMFD(JSON_TAG, json.length, Buffer.from(json, 'utf8').toString('base64'));
  assert.deepEqual(seen, [{ type: 'param', param: 1, value: 0.25 }, { type: 'controls', note: 'Größe' }]);
});

const page = fileURLToPath(new URL('../kit/look/viewer/index.html', import.meta.url));
test('the viewer page reaches every import offline', () => {
  const { files, missing } = resolveImports([page]);
  assert.deepEqual(missing, []);
  assert.ok(files.some((f) => f.endsWith('GTAOPass.js')));
});

test('a pitch or mod wheel rolls about its axle, its range split either side of center', () => {
  const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} vs ${b}`);
  assert.equal(wheelTurn(0.5, 60), 0);
  close(wheelTurn(1, 60), Math.PI / 6);
  close(wheelTurn(0, 60), -Math.PI / 6);
});

test('the viewer drags a wheel like a knob and springs a sprung wheel back to center on release', () => {
  const src = readFileSync(new URL('../kit/look/viewer/viewer.js', import.meta.url), 'utf8');
  assert.match(src, /c\.kind === 'wheel'/, 'a wheel is posed');
  assert.match(src, /\['knob', 'fader', 'wheel'\]\.includes\(held\.kind\)/, 'a wheel drags like a knob');
  assert.match(src, /held\.kind === 'wheel' && held\.spring\) setValue\(held, 0\.5\)/, 'a pitch wheel springs back');
});

// The plugin window loads its own page (plugin-window/web/index.html) from the bundle: it says it's the plugin by its
// html tag, since the plugin can't add a query, and it sits one folder above viewer/, so the default look.json is found
// from the viewer's own file, not the page's.
test('the plugin page is the plugin by its html tag; the workshop by ?plugin=1', () => {
  const src = readFileSync(new URL('../kit/look/viewer/viewer.js', import.meta.url), 'utf8');
  assert.match(src, /const PLUGIN = query\.has\('plugin'\) \|\| document\.documentElement\.dataset\.host === 'plugin';/);
});

test('with no ?look, look.json is found beside the viewer folder, wherever the page is', () => {
  const src = readFileSync(new URL('../kit/look/viewer/viewer.js', import.meta.url), 'utf8');
  assert.match(src, /const LOOK_URL = query\.has\('look'\) \? new URL\(query\.get\('look'\), location\.href\) : new URL\('\.\.\/look\.json', import\.meta\.url\);/);
});

test('a parameter the plugin sends before the model is in is kept for its control', () => {
  const src = readFileSync(new URL('../kit/look/viewer/viewer.js', import.meta.url), 'utf8');
  assert.match(src, /if \(m\.type === 'param'\) \{\s*known\.set\(m\.param, m\.value\);/);
  assert.match(src, /value: known\.get\(spec\.param\) \?\? spec\.value \?\?/);
});

test('the plugin page says hello once its line to the plugin is open, so the plugin answers with values and its still', () => {
  const src = readFileSync(new URL('../kit/look/viewer/viewer.js', import.meta.url), 'utf8');
  assert.match(src, /bridge\.onMessage\(\(m\) => \{[\s\S]*?\n\}\);\n(?:\/\/.*\n)*if \(PLUGIN\) bridge\.send\(\{ type: 'hello' \}\);/);
});

test('a step button moves its parameter one position and stops at the ends', () => {
  assert.equal(stepValue(0.5, 5, 1), 0.75);
  assert.equal(stepValue(0.5, 5, -1), 0.25);
  assert.equal(stepValue(1, 5, 1), 1);
  assert.equal(stepValue(0, 5, -1), 0);
  assert.equal(stepValue(0.26, 5, 1), 0.5);   // from the nearest position
});

test('an LED lights while its control is on, or, lit "off-center", while it is away from the middle', () => {
  assert.equal(ledLit(1), true);
  assert.equal(ledLit(0), false);
  assert.equal(ledLit(0.5, 'off-center'), false);
  assert.equal(ledLit(0.75, 'off-center'), true);
  assert.equal(ledLit(0.25, 'off-center'), true);
});

// Task 4 (Plan 2c): the light a look names. setup.js is pure: it reads the setup files through fetchJSON.
import { loadSetup, missingMaps } from '../kit/look/viewer/setup.js';
import { parseConstants } from '../kit/look/viewer/constants.js';
import { pathToFileURL } from 'node:url';

const studioURL = pathToFileURL(fileURLToPath(new URL('../kit/look/studio/', import.meta.url)) + '/');
const fetchJSON = async (url) => JSON.parse(readFileSync(fileURLToPath(url), 'utf8'));
const C = parseConstants(readFileSync(new URL('../kit/look/ViewConstants.h', import.meta.url), 'utf8'));

test('a look with no light gets pedal-top, with today\'s constants', async () => {
  const s = await loadSetup({}, C, { studioURL, fetchJSON });
  assert.equal(s.name, 'pedal-top');
  assert.deepEqual(s.key.dir, C.kKeyLightDir);
  assert.equal(s.key.intensity, C.kKeyIntensity);
  assert.deepEqual(s.backdrop, C.kBackdropSRGB);
  assert.match(String(s.fill), /\/studio\/studio_fill\.hdr$/);
  assert.match(String(s.reflect), /\/studio\/studio_reflect\.hdr$/);
});

test('a look\'s light names its setup\'s maps, key and backdrop', async () => {
  const file = JSON.parse(readFileSync(new URL('../kit/look/studio/setups/clean-product.json', import.meta.url), 'utf8'));
  const key = file.lights.find((l) => l.kind === 'key');
  const s = await loadSetup({ light: 'clean-product' }, C, { studioURL, fetchJSON });
  assert.equal(s.name, 'clean-product');
  assert.match(String(s.fill), /\/studio\/out\/clean-product\/studio_fill\.hdr$/);
  assert.match(String(s.reflect), /\/studio\/out\/clean-product\/studio_reflect\.hdr$/);
  assert.deepEqual(s.key, { dir: key.dir, sizeDeg: key.size_deg, intensity: key.intensity, distanceM: key.distance_m });
  assert.deepEqual(s.backdrop, file.backdrop);
});

test('an unknown light lists the setups there are', async () => {
  await assert.rejects(loadSetup({ light: 'clean-prodcut' }, C, { studioURL, fetchJSON }),
    (e) => /No setup "clean-prodcut"/.test(e.message) && /clean-product/.test(e.message) && /pedal-top/.test(e.message));
});

test('missingMaps names the command that makes them', () => {
  assert.match(missingMaps('soft-studio'), /soft-studio/);
  assert.match(missingMaps('soft-studio'), /make_studio\.py --setup soft-studio/);
});

test('the viewer takes its light from setup.js, not straight from the constants', () => {
  const src = readFileSync(new URL('../kit/look/viewer/viewer.js', import.meta.url), 'utf8');
  assert.ok(!src.includes('C.kKeyLightDir'), 'no kKeyLightDir in viewer.js');
  assert.match(src, /import \{ loadSetup, missingMaps \} from '\.\/setup\.js'/);
  assert.match(src, /missingMaps\(/);
});
