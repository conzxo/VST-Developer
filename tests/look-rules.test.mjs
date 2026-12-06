// SPDX-License-Identifier: MIT
// Copyright (c) 2026 conz
// The look rules learned on real designs (reference/look-rules.md), and the metal check that backs one of them:
// polished metal on a big flat part mirrors the studio's dark side and reads as black glass.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { NEEDS_NUMPY, py, pyCode } from './helpers/python.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = (f) => readFileSync(join(root, f), 'utf8');
const METAL = join(root, 'kit/look/checks/metal.py');

test('the rules page holds each rule, with no em dash', () => {
  const t = read('skills/look/reference/look-rules.md');
  for (const w of ['one change at a time', 'one click', 'Kept for later', '--section kept', 'very good',
                   'what the user points at', 'drawn', 'seam', 'metal.py', '0.45', 'flush', 'three blacks',
                   'closeup.py']) {
    assert.ok(t.includes(w), w);
  }
  assert.ok(!/—/.test(t), 'an em dash');
});

test('the look skill points at the rules, the metal check and the close-ups', () => {
  const s = read('skills/look/SKILL.md');
  for (const w of ['reference/look-rules.md', 'metal.py', 'closeup.py']) assert.ok(s.includes(w), w);
  const checks = read('skills/look/reference/checks.md');
  for (const w of ['metal.py', 'closeup.py']) assert.ok(checks.includes(w), w);
  assert.ok(read('skills/look/reference/style-profile.md').includes('Kept for later'));
  const kit = read('kit/look/checks/README.md');
  for (const w of ['metal.py', 'closeup.py']) assert.ok(kit.includes(w), w);
});

// A model of flat squares in the XZ plane (facing +Y), one node and material each: [name, rough, metal, size mm, at].
const dir = join(mkdtempSync(join(tmpdir(), 'metal-')), 'with space');
mkdirSync(dir);
function model(file, parts) {
  const r = pyCode(`
import json, struct
import numpy as np
parts = ${JSON.stringify(parts)}
blob, views, accs, meshes, nodes, mats = b"", [], [], [], [], []
def add(arr, target):
    global blob
    data = arr.tobytes()
    views.append({"buffer": 0, "byteOffset": len(blob), "byteLength": len(data), "target": target})
    blob += data + b"\\0" * (-len(data) % 4)
    return len(views) - 1
for i, (name, rough, metal, sq, at) in enumerate(parts):
    for j, (x0, z0) in enumerate(at):
        s = sq / 1000.0
        p = np.array([[x0, 0, z0], [x0 + s, 0, z0], [x0 + s, 0, z0 + s], [x0, 0, z0 + s]], np.float32)
        idx = np.array([0, 2, 1, 0, 3, 2], np.uint16)
        pv, iv = add(p, 34962), add(idx, 34963)
        accs.append({"bufferView": pv, "componentType": 5126, "count": 4, "type": "VEC3",
                     "min": p.min(0).tolist(), "max": p.max(0).tolist()})
        accs.append({"bufferView": iv, "componentType": 5123, "count": 6, "type": "SCALAR"})
        meshes.append({"primitives": [{"attributes": {"POSITION": len(accs) - 2}, "indices": len(accs) - 1,
                                       "material": i}]})
        nodes.append({"name": f"{name}_{j}", "mesh": len(meshes) - 1})
    mats.append({"name": name, "pbrMetallicRoughness": {"baseColorFactor": [0.8, 0.8, 0.8, 1],
                                                         "metallicFactor": metal, "roughnessFactor": rough}})
doc = {"asset": {"version": "2.0"}, "scene": 0, "scenes": [{"nodes": list(range(len(nodes)))}], "nodes": nodes,
       "meshes": meshes, "materials": mats, "accessors": accs, "bufferViews": views,
       "buffers": [{"byteLength": len(blob)}]}
js = json.dumps(doc).encode()
js += b" " * (-len(js) % 4)
with open(${JSON.stringify(file)}, "wb") as f:
    f.write(struct.pack("<4sII", b"glTF", 2, 28 + len(js) + len(blob)))
    f.write(struct.pack("<I4s", len(js), b"JSON") + js + struct.pack("<I4s", len(blob), b"BIN\\0") + blob)
`);
  assert.equal(r.status, 0, r.stderr);
  return file;
}
const metal = (...args) => py([METAL, ...args]);

test('a big flat panel of polished metal fails; rough, small or not metal passes', { skip: NEEDS_NUMPY }, () => {
  const glb = model(join(dir, 'panels.glb'), [
    ['mat_glass_metal', 0.2, 1, 60, [[0, 0]]],          // 3,600 mm2 at roughness 0.2: black glass
    ['mat_satin', 0.6, 1, 60, [[0.1, 0]]],              // as big, rough enough
    ['mat_cap', 0.2, 1, 10, [[0.2, 0]]],                // polished, but small
    ['mat_gloss_paint', 0.1, 0, 60, [[0.3, 0]]],        // glossy, but not metal
  ]);
  const r = metal(glb);
  assert.equal(r.status, 1, r.stdout + r.stderr);
  const line = (m) => r.stdout.split('\n').find((l) => l.includes(m));
  assert.match(line('mat_glass_metal'), /^fail /);
  assert.match(line('mat_satin'), /^pass /);
  assert.match(line('mat_cap'), /^pass /);
  assert.equal(line('mat_gloss_paint'), undefined, 'a material that is not metal is not listed');
});

test('many small polished parts in one plane are each judged alone, not added up', { skip: NEEDS_NUMPY }, () => {
  const nine = Array.from({ length: 9 }, (_, i) => [i * 0.03, 0]);     // nine 15 mm caps, 2,025 mm2 together
  const r = metal(model(join(dir, 'caps.glb'), [['mat_caps', 0.15, 1, 15, nine]]));
  assert.equal(r.status, 0, r.stdout + r.stderr);
});

test('the limits can be set, and a missing file is a plain message', { skip: NEEDS_NUMPY }, () => {
  const glb = model(join(dir, 'one.glb'), [['mat_plate', 0.4, 1, 30, [[0, 0]]]]);   // 900 mm2 at 0.4
  assert.equal(metal(glb).status, 1);
  assert.equal(metal(glb, '--min-rough', '0.35').status, 0);
  assert.equal(metal(glb, '--max-flat-mm2', '1000').status, 0);
  const r = metal(join(dir, 'nothing here.glb'));
  assert.equal(r.status, 2);
  assert.match(r.stderr, /No such file/);
});

test('the kit\'s demo pedals pass: their polished metal is all small parts', { skip: NEEDS_NUMPY }, () => {
  for (const f of ['kit/look/wedge/out/wedge.glb', 'kit/look/demo/out/enclosure.glb']) {
    const r = metal(join(root, f));
    assert.equal(r.status, 0, `${f}\n${r.stdout}${r.stderr}`);
  }
});
