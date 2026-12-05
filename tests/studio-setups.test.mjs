import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, mkdtempSync, mkdirSync, copyFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { NEEDS_NUMPY, py, pyCode } from './helpers/python.mjs';

// The lighting setups (studio/setups/*.json) and the maps make_studio.py --setup paints from them.
const studio = fileURLToPath(new URL('../kit/look/studio', import.meta.url));
const setupsDir = join(studio, 'setups');
const header = fileURLToPath(new URL('../kit/look/ViewConstants.h', import.meta.url));
const make = join(studio, 'make_studio.py');
const tmp = () => {
  const d = join(mkdtempSync(join(tmpdir(), 'setups-')), 'with space');
  mkdirSync(d, { recursive: true });
  return d;
};
const setupFiles = () => readdirSync(setupsDir).filter((f) => f.endsWith('.json') && f !== 'index.json');
const read = (f) => JSON.parse(readFileSync(join(setupsDir, f), 'utf8'));
const unit = (v) => Math.abs(Math.hypot(...v) - 1) < 0.01;

// Python run against setups.py, with a helper that reads a map at a source direction.
const paintPy = (body) => pyCode(`
import sys, json, math, numpy as np; sys.path.insert(0, ${JSON.stringify(studio)})
from setups import paint
H, W = 512, 1024
def at(img, d):
    d = np.array(d, float); d /= np.linalg.norm(d)
    u = math.atan2(d[2], d[0]) / (2 * math.pi) + 0.5
    v = 0.5 - math.asin(d[1]) / math.pi
    return float(img[min(H - 1, int(v * H)), min(W - 1, int(u * W)), 1])
def deg(a, b, t):   # the direction t degrees from a toward b
    a, b = np.array(a, float), np.array(b, float); t = math.radians(t)
    return list(a * math.cos(t) + b * math.sin(t))
room = np.zeros((H, W, 3), np.float32)
${body}`);

test('the five setups are there', () => {
  assert.deepEqual(setupFiles().map((f) => f.replace(/\.json$/, '')).sort(),
    ['clean-product', 'dark-stage', 'glossy-plastic', 'pedal-top', 'soft-studio']);
});

test('every setup file is valid and names itself', () => {
  for (const f of setupFiles()) {
    const s = read(f);
    assert.equal(s.name, f.replace(/\.json$/, ''), f);
    assert.ok(typeof s.says === 'string' && s.says.length > 10, `${f}: says`);
    assert.ok(Array.isArray(s.suits) && s.suits.length > 0, `${f}: suits`);
    if (s.builtin) continue;
    assert.ok(s.backdrop.length === 3 && s.backdrop.every((v) => v >= 0 && v <= 1), `${f}: backdrop`);
    assert.ok(s.fill > 0, `${f}: fill`);
    const keys = s.lights.filter((l) => l.kind === 'key');
    assert.equal(keys.length, 1, `${f}: one key`);
    assert.equal(keys[0].shadow, true, `${f}: the key casts the shadow`);
    for (const l of s.lights) {
      assert.ok(['strip', 'scrim', 'disc', 'key'].includes(l.kind), `${f}: ${l.kind}`);
      assert.ok(unit(l.dir), `${f}: ${l.kind} dir is a unit vector`);
      if (l.kind !== 'key') assert.notEqual(l.shadow, true, `${f}: only the key casts a shadow`);
    }
  }
});

test('a generated setup\'s maps are 1024 x 512 Radiance files, and the same twice', { skip: NEEDS_NUMPY }, () => {
  const [a, b] = [tmp(), tmp()];
  for (const out of [a, b]) {
    const r = py([make, '--constants', header, '--setup', 'clean-product', '--out', out]);
    assert.equal(r.status, 0, r.stderr);
  }
  for (const f of ['studio_fill.hdr', 'studio_reflect.hdr']) {
    const buf = readFileSync(join(a, f));
    assert.match(buf.toString('latin1', 0, 200), /\n\n-Y 512 \+X 1024\n/, f);
    assert.ok(buf.equals(readFileSync(join(b, f))), `${f}: same bytes`);
  }
});

test('a strip lights only its own band', { skip: NEEDS_NUMPY }, () => {
  const r = paintPy(`
s = {"fill": 0.0, "lights": [{"kind": "strip", "dir": [0, -1, 0], "along": [1, 0, 0], "length_deg": 60,
     "width_deg": 10, "radiance": 5}, {"kind": "key", "dir": [0, -1, 0], "size_deg": 0.001, "intensity": 0.0,
     "distance_m": 0.5, "shadow": True}]}
fill, reflect = paint(s, room, H, W)
up = [0, 1, 0]
print(json.dumps([at(reflect, up), at(reflect, deg(up, [1, 0, 0], 25)), at(reflect, deg(up, [0, 0, -1], 25)),
                  at(reflect, deg(up, [1, 0, 0], 35)), at(fill, deg(up, [1, 0, 0], 25))]))`);
  assert.equal(r.status, 0, r.stderr);
  const [src, along, across, past, fill] = JSON.parse(r.stdout);
  assert.ok(Math.abs(src - 5) < 1e-3 && Math.abs(along - 5) < 1e-3, `in the strip: ${src}, ${along}`);
  assert.equal(across, 0);
  assert.equal(past, 0);
  assert.ok(Math.abs(fill - 5) < 1e-3, `the fill map holds it too: ${fill}`);
});

test('a scrim falls off from its center', { skip: NEEDS_NUMPY }, () => {
  const r = paintPy(`
s = {"fill": 0.0, "lights": [{"kind": "scrim", "dir": [0, -1, 0], "size_deg": 90, "falloff": 0.6, "radiance": 1},
     {"kind": "key", "dir": [0, -1, 0], "size_deg": 0.001, "intensity": 0.0, "distance_m": 0.5, "shadow": True}]}
fill, reflect = paint(s, room, H, W)
up = [0, 1, 0]
print(json.dumps([at(reflect, up), at(reflect, deg(up, [1, 0, 0], 44)), at(reflect, deg(up, [1, 0, 0], 46))]))`);
  assert.equal(r.status, 0, r.stderr);
  const [center, edge, out] = JSON.parse(r.stdout);
  assert.ok(Math.abs(center - 1) < 0.02, `center ${center}`);
  assert.ok(Math.abs(edge - 0.4) < 0.05, `edge ${edge}`);
  assert.equal(out, 0);
});

test('the key is a disc in the reflect map, not in the fill, and it lights the paper', { skip: NEEDS_NUMPY }, () => {
  const r = paintPy(`
s = {"fill": 0.1, "lights": [{"kind": "key", "dir": [0, -1, 0], "size_deg": 20, "intensity": 0.5,
     "distance_m": 0.5, "shadow": True}]}
fill, reflect = paint(s, room, H, W)
rr = 0.5 * math.sin(math.radians(10))
s0 = dict(s, lights=[dict(s["lights"][0], intensity=0.0)])
fill0, _ = paint(s0, room, H, W)
print(json.dumps([at(reflect, [0, 1, 0]), 0.5 / (math.pi * rr * rr), at(fill, [0, 1, 0]), at(fill, [0, -1, 0]),
                  at(fill0, [0, -1, 0])]))`);
  assert.equal(r.status, 0, r.stderr);
  const [disc, expected, fillUp, paper, paperNoKey] = JSON.parse(r.stdout);
  assert.ok(Math.abs(disc / expected - 1) < 1e-3, `disc ${disc} vs ${expected}`);
  assert.ok(Math.abs(fillUp - 0.1) < 1e-4, `the fill has no key: ${fillUp}`);
  assert.ok(paper > paperNoKey * 1.5, `the key lights the paper: ${paper} vs ${paperNoKey}`);
});

test('an unknown setup lists the ones there are', { skip: NEEDS_NUMPY }, () => {
  const r = py([make, '--constants', header, '--setup', 'clean-prodcut', '--out', tmp()]);
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /clean-product/);
  assert.match(r.stderr, /pedal-top/);
});

test('pedal-top is today\'s studio: --setup pedal-top is refused, no --setup keeps the bytes', { skip: NEEDS_NUMPY }, () => {
  const refused = py([make, '--constants', header, '--setup', 'pedal-top', '--out', tmp()]);
  assert.notEqual(refused.status, 0);
  assert.match(refused.stderr, /no --setup/);
  const out = tmp();
  copyFileSync(join(studio, 'studio_room.hdr'), join(out, 'studio_room.hdr'));
  const r = py([make, '--constants', header, '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  for (const f of ['studio_fill.hdr', 'studio_reflect.hdr']) {
    assert.ok(readFileSync(join(out, f)).equals(readFileSync(join(studio, f))), f);
  }
});

// The mirror-line check: a flat panel mirrors the arc from straight up to 70 degrees toward -Z across the top and
// angled views; no lamp may sit on it, and it needs a gradient (docs: checks/README.md).
const mirrorLine = fileURLToPath(new URL('../kit/look/checks/mirror_line.py', import.meta.url));

test('the mirror-line check fails today\'s pedal studio, by design', { skip: NEEDS_NUMPY }, () => {
  // pedal-top is exempt from passing: its key sits 19 degrees off straight up, on the line, which is the glare this
  // check exists to catch. It stays as it is so no existing look changes.
  const r = py([mirrorLine, join(studio, 'studio_reflect.hdr')]);
  assert.equal(r.status, 1, r.stdout + r.stderr);
  assert.match(r.stdout, /fail\s+no lamp on the line/i);
});

test('a lamp on the mirror line fails; a gradient beside it passes', { skip: NEEDS_NUMPY }, () => {
  const out = tmp();
  const made = paintPy(`
from hdr import write_hdr
room[:] = 0.3
key = {"kind": "key", "dir": [0, -1, 0], "size_deg": 0.001, "intensity": 0.0, "distance_m": 0.5, "shadow": True}
m17 = np.array([0, math.cos(math.radians(34)), -math.sin(math.radians(34))])
lamp = {"fill": 0.3, "lights": [{"kind": "disc", "dir": list(-m17), "size_deg": 20, "radiance": 10}, key]}
side = m17 * math.cos(math.radians(30)) + np.array([1, 0, 0]) * math.sin(math.radians(30))
soft = {"fill": 0.3, "lights": [{"kind": "scrim", "dir": list(-side), "size_deg": 90, "falloff": 0.6, "radiance": 0.6}, key]}
write_hdr(${JSON.stringify(join(out, 'lamp.hdr'))}, paint(lamp, room, H, W)[1])
write_hdr(${JSON.stringify(join(out, 'soft.hdr'))}, paint(soft, room, H, W)[1])`);
  assert.equal(made.status, 0, made.stderr);
  const lamp = py([mirrorLine, join(out, 'lamp.hdr')]);
  assert.equal(lamp.status, 1, lamp.stdout);
  assert.match(lamp.stdout, /fail\s+no lamp on the line/i);
  const soft = py([mirrorLine, join(out, 'soft.hdr')]);
  assert.equal(soft.status, 0, soft.stdout + soft.stderr);
  assert.match(soft.stdout, /pass\s+no lamp on the line/i);
  assert.match(soft.stdout, /pass\s+a falloff along it/i);
});

// Task 3: each generated setup passes the check, and keeps its character (the design's table).
const generated = () => setupFiles().map(read).filter((s) => !s.builtin);
const src = (l) => l.dir.map((v) => -v);   // where a light sits

test('every generated setup passes the mirror-line check, lit and with a falloff', { skip: NEEDS_NUMPY }, () => {
  for (const s of generated()) {
    const out = tmp();
    const made = py([make, '--constants', header, '--setup', s.name, '--out', out]);
    assert.equal(made.status, 0, made.stderr);
    const r = py([mirrorLine, join(out, 'studio_reflect.hdr')]);
    assert.equal(r.status, 0, `${s.name}:\n${r.stdout}${r.stderr}`);
    assert.match(r.stdout, /pass\s+the line is lit/i, s.name);
  }
});

// The owner, 2026-12-05: "I don't want lighting to be different colors... just different brightness levels".
test('every setup is neutral: each light one brightness, the backdrop gray', () => {
  const gray = (c) => typeof c === 'number' || (c[0] === c[1] && c[1] === c[2]);
  for (const s of generated()) {
    assert.ok(gray(s.backdrop), `${s.name}: backdrop ${s.backdrop}`);
    for (const l of s.lights) if (l.radiance !== undefined) assert.ok(gray(l.radiance), `${s.name}: a ${l.kind} of ${l.radiance}`);
  }
});

test('each setup keeps its character', () => {
  const by = Object.fromEntries(generated().map((s) => [s.name, s]));
  const strips = by['clean-product'].lights.filter((l) => l.kind === 'strip');
  assert.ok(strips.some((l) => src(l)[0] > 0.5) && strips.some((l) => src(l)[0] < -0.5), 'clean-product: strips left and right');
  const big = by['glossy-plastic'].lights.filter((l) => l.kind === 'scrim').sort((a, b) => b.size_deg - a.size_deg)[0];
  assert.ok(big && src(big)[2] < 0 && src(big)[1] > 0.3, 'glossy-plastic: its large soft light is behind and above');
  const soft = by['soft-studio'];
  assert.ok(soft.lights.every((l) => l.kind !== 'strip'), 'soft-studio: soft lights only, no strips');
  assert.ok(soft.fill > by['dark-stage'].fill && soft.fill < by['clean-product'].fill, 'soft-studio: a darker room');
  const rims = by['dark-stage'].lights.filter((l) => l.kind === 'strip');
  assert.ok(rims.length === 2 && rims.every((l) => src(l)[2] < 0), 'dark-stage: two rim strips behind');
  assert.ok(by['dark-stage'].fill < 0.15, 'dark-stage: low light');
});

test('fitting a setup to a photo writes its key into the setup file, and nothing else', { skip: NEEDS_NUMPY }, () => {
  const out = tmp();
  const folder = join(out, 'setups');
  mkdirSync(folder);
  copyFileSync(join(setupsDir, 'soft-studio.json'), join(folder, 'soft-studio.json'));
  const before = JSON.parse(readFileSync(join(folder, 'soft-studio.json'), 'utf8'));
  const constantsBefore = readFileSync(header, 'utf8');
  writeFileSync(join(out, 'light.json'), JSON.stringify({ face: 0.2 }));
  const mk = pyCode(`
import sys, numpy as np; sys.path.insert(0, ${JSON.stringify(studio)})
from hdr import write_hdr
write_hdr(${JSON.stringify(join(out, 'sky.hdr'))}, np.ones((32, 64, 3), np.float32))`);
  assert.equal(mk.status, 0, mk.stderr);
  const r = py([join(studio, 'fit_studio.py'), join(out, 'sky.hdr'), '0', '0.6', join(out, 'turned.hdr'),
    '--light', join(out, 'light.json'), '--albedo', '0.5', '--constants', header,
    '--setup', 'soft-studio', '--setups', folder]);
  assert.equal(r.status, 0, r.stderr);
  const after = JSON.parse(readFileSync(join(folder, 'soft-studio.json'), 'utf8'));
  const key = (s) => s.lights.find((l) => l.kind === 'key');
  assert.notEqual(key(after).intensity, key(before).intensity, 'the key was fitted');
  assert.match(r.stdout, /soft-studio/);
  const strip = (s) => ({ ...s, lights: s.lights.map((l) => (l.kind === 'key' ? { ...l, intensity: 0 } : l)) });
  assert.deepEqual(strip(after), strip(before), 'nothing else in the file changed');
  assert.equal(readFileSync(header, 'utf8'), constantsBefore, 'ViewConstants.h untouched');
});

test('setups/index.json lists every setup, so the viewer can say which there are', () => {
  const index = JSON.parse(readFileSync(join(setupsDir, 'index.json'), 'utf8'));
  assert.deepEqual(index, setupFiles().map((f) => f.replace(/\.json$/, '')).sort());
});
