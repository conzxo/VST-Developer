// SPDX-License-Identifier: MIT
// Copyright (c) 2026 conz
// Close-ups (kit/look/checks/closeup.py): one render per kind of part, close enough to judge its finish, in the
// studio's light, headless. The viewer zooms only toward the model's center, so a part's finish can't be judged there.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { NEEDS_NUMPY, pyCode } from './helpers/python.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const SCRIPT = join(root, 'kit/look/checks/closeup.py');
const GLB = join(root, 'kit/look/wedge/out/wedge.glb');
const BLENDER = ['/Applications/Blender.app/Contents/MacOS/Blender', 'blender']
  .find((b) => spawnSync(b, ['--version'], { encoding: 'utf8' }).status === 0);
const skip = (!BLENDER && 'needs Blender') || NEEDS_NUMPY;
const out = () => { const d = join(mkdtempSync(join(tmpdir(), 'closeup-')), 'with space'); mkdirSync(d); return d; };
const closeup = (...args) => spawnSync(BLENDER, ['-b', '--factory-startup', '-noaudio', '-P', SCRIPT, '--', ...args],
                                       { encoding: 'utf8' });

// Each image's size, how much its luminance varies, and its center against its corners.
function measure(files) {
  const r = pyCode(`
import json
import numpy as np
from PIL import Image
out = {}
for f in ${JSON.stringify(files)}:
    a = np.asarray(Image.open(f).convert("RGB"), dtype=float) / 255
    y = a @ [0.2126, 0.7152, 0.0722]
    h, w = y.shape
    c = y[h * 2 // 5:h * 3 // 5, w * 2 // 5:w * 3 // 5].mean()
    k = np.concatenate([y[:h // 8, :w // 8].ravel(), y[-h // 8:, -w // 8:].ravel()]).mean()
    out[f.rsplit("/", 1)[1]] = {"size": [w, h], "std": float(y.std()), "center": float(c), "corners": float(k)}
print(json.dumps(out))`);
  assert.equal(r.status, 0, r.stderr);
  return JSON.parse(r.stdout);
}

test('by default, one close-up of each kind of part, the part filling the frame', { skip, timeout: 600000 }, () => {
  const d = out();
  const r = closeup(GLB, d, '--size', '96', '--samples', '4');
  assert.equal(r.status, 0, r.stderr.slice(-2000) + r.stdout.slice(-2000));
  const files = readdirSync(d).sort();
  assert.deepEqual(files, ['footswitch_1.png', 'knob_1.png', 'led_1.png', 'toggle_1.png']);
  const m = measure(files.map((f) => join(d, f)));
  for (const [f, v] of Object.entries(m)) {
    assert.deepEqual(v.size, [96, 96], f);
    assert.ok(v.std > 0.03, `${f} is nearly flat: ${v.std}`);
  }
  assert.ok(m['knob_1.png'].corners - m['knob_1.png'].center > 0.15, 'the black knob fills the middle of its frame');
});

test('--parts picks the parts; an unknown part is a plain message', { skip, timeout: 600000 }, () => {
  const d = out();
  const r = closeup(GLB, d, '--parts', 'knob_5', '--size', '64', '--samples', '2');
  assert.equal(r.status, 0, r.stderr.slice(-2000) + r.stdout.slice(-2000));
  assert.deepEqual(readdirSync(d), ['knob_5.png']);
  const bad = closeup(GLB, out(), '--parts', 'knob_99');
  assert.equal(bad.status, 2);
  assert.match(bad.stdout + bad.stderr, /no part named "knob_99"/);
});
