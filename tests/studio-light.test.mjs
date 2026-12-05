import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, mkdirSync, copyFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { NEEDS_NUMPY, py, pyCode } from './helpers/python.mjs';

const studio = fileURLToPath(new URL('../kit/look/studio', import.meta.url));
const header = fileURLToPath(new URL('../kit/look/ViewConstants.h', import.meta.url));
const FILES = ['studio_fill.hdr', 'studio_room.hdr', 'studio_reflect.hdr'];
const tmp = () => {
  const d = join(mkdtempSync(join(tmpdir(), 'studio-')), 'with space');
  mkdirSync(d, { recursive: true });
  return d;
};

test('each shipped light file is a Radiance file the size of the source room', () => {
  for (const f of FILES) {
    const buf = readFileSync(join(studio, f));
    const head = buf.toString('latin1', 0, buf.indexOf('\n\n') + 40);
    assert.ok(head.startsWith('#?RADIANCE\n'), f);
    assert.match(head, /FORMAT=32-bit_rle_rgbe/, f);
    assert.match(head, /\n\n-Y 1024 \+X 2048\n/, f);
  }
});

test('remaking the light without the source room gives the same bytes', { skip: NEEDS_NUMPY }, () => {
  const out = tmp();
  copyFileSync(join(studio, 'studio_room.hdr'), join(out, 'studio_room.hdr'));
  const r = py([join(studio, 'make_studio.py'), '--constants', header, '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  for (const f of ['studio_fill.hdr', 'studio_reflect.hdr']) {
    assert.ok(readFileSync(join(out, f)).equals(readFileSync(join(studio, f))), f);
  }
});

test('the fill reads kFillZenith straight up and kFill at 45 degrees', { skip: NEEDS_NUMPY }, () => {
  const r = pyCode(`
import sys, json; sys.path.insert(0, ${JSON.stringify(studio)})
from hdr import read_hdr
img = read_hdr(${JSON.stringify(join(studio, 'studio_fill.hdr'))})
h, w, _ = img.shape
print(json.dumps([float(img[0, 0, 1]), float(img[h // 4, 0, 1])]))`);
  assert.equal(r.status, 0, r.stderr);
  const [up, at45] = JSON.parse(r.stdout);
  assert.ok(Math.abs(up / 0.202 - 1) < 0.01, `zenith ${up}`);
  assert.ok(Math.abs(at45 / 0.338 - 1) < 0.01, `45 degrees ${at45}`);
});

test('fitting turns the room and prints the light numbers from the measured face', { skip: NEEDS_NUMPY }, () => {
  const out = tmp();
  // A uniform sky of radiance 1 lights an upward face with pi; with no key share, the strength is what makes the
  // measured face: pi (face + 0.04) / albedo / pi.
  writeFileSync(join(out, 'light.json'), JSON.stringify({ face: 0.2 }));
  const mk = pyCode(`
import sys, numpy as np; sys.path.insert(0, ${JSON.stringify(studio)})
from hdr import write_hdr
write_hdr(${JSON.stringify(join(out, 'sky.hdr'))}, np.ones((32, 64, 3), np.float32))`);
  assert.equal(mk.status, 0, mk.stderr);
  const r = py([join(studio, 'fit_studio.py'), join(out, 'sky.hdr'), '90', '0', join(out, 'turned.hdr'),
    '--light', join(out, 'light.json'), '--albedo', '0.5', '--constants', header]);
  assert.equal(r.status, 0, r.stderr);
  const strength = Number(r.stdout.match(/kIblStrength\s+=\s+([\d.]+)/)[1]);
  assert.ok(Math.abs(strength - 0.48) < 0.01, `strength ${strength}`);
  assert.match(r.stdout, /kKeyIntensity\s+=/);
  assert.match(r.stdout, /kFloorAlbedo\s+=/);
});

test('measuring a reference photo reads the face, the backdrop and where the shadow falls', { skip: NEEDS_NUMPY }, () => {
  const out = tmp();
  // A grey backdrop (sRGB 200), a face (sRGB 120) and a shadow 10 px right and 20 px down of the object.
  const mk = pyCode(`
import numpy as np; from PIL import Image
o = ${JSON.stringify(out)}
img = np.full((200, 200, 3), 200, np.uint8); obj = np.zeros((200, 200), bool); obj[60:140, 60:140] = True
sh = np.zeros((200, 200), bool); sh[80:160, 70:150] = True; sh &= ~obj
img[sh] = 150; img[obj] = 120
Image.fromarray(img).save(o + '/ref.png')
face = np.zeros((200, 200), bool); face[70:130, 70:130] = True
back = np.zeros((200, 200), bool); back[:30] = True
for name, m in (('face', face), ('back', back), ('shadow', sh), ('object', obj)):
    Image.fromarray((m * 255).astype(np.uint8)).save(o + '/' + name + '.png')`);
  assert.equal(mk.status, 0, mk.stderr);
  const r = py([join(studio, 'measure_light.py'), join(out, 'ref.png'), '--face', join(out, 'face.png'),
    '--backdrop', join(out, 'back.png'), '--shadow', join(out, 'shadow.png'), '--object', join(out, 'object.png'),
    '--out', join(out, 'light.json')]);
  assert.equal(r.status, 0, r.stderr);
  const light = JSON.parse(readFileSync(join(out, 'light.json'), 'utf8'));
  const lin = (v) => ((v / 255 + 0.055) / 1.055) ** 2.4;
  assert.ok(Math.abs(light.face - lin(120)) < 0.002, `face ${light.face}`);
  assert.deepEqual(light.backdrop_srgb, [200, 200, 200]);
  assert.ok(Math.abs(light.shadow_ratio - lin(150) / lin(200)) < 0.01);
  assert.ok(light.shadow_offset_px[0] > 0 && light.shadow_offset_px[1] > light.shadow_offset_px[0]);
});

test('bad arguments are a plain message and exit 2, not a traceback', { skip: NEEDS_NUMPY }, () => {
  const r = py([join(studio, 'measure_light.py'), '/nope/ref.png']);
  assert.equal(r.status, 2);
  assert.doesNotMatch(r.stderr, /Traceback/);
  assert.match(r.stderr, /^measure_light: /m);
});
