// SPDX-License-Identifier: MIT
// Copyright (c) 2026 conz
// add-kit: puts the engine or accuracy kit into a user's project, never overwriting.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { addKit } from '../lib/kit.mjs';

const BIN = fileURLToPath(new URL('../bin/add-kit.mjs', import.meta.url));
const project = () => {
  const dir = join(mkdtempSync(join(tmpdir(), 'proj-')), 'with space');
  mkdirSync(dir);
  return dir;
};
// A stand-in kit folder holding the things that must stay behind.
const fakeKits = () => {
  const kits = mkdtempSync(join(tmpdir(), 'kits-'));
  for (const f of ['engine/README.md', 'engine/src/A.h', 'engine/build/junk.o', 'engine/tests/__pycache__/x.pyc']) {
    mkdirSync(join(kits, f, '..'), { recursive: true });
    writeFileSync(join(kits, f), 'x');
  }
  return kits;
};

test('add-kit copies the engine kit without build folders', () => {
  const dir = project();
  const { made, skipped } = addKit(dir, 'engine', { kits: fakeKits() });
  assert.deepEqual(made.sort(), ['README.md', 'src/A.h']);
  assert.deepEqual(skipped, []);
  assert.ok(existsSync(join(dir, 'engine', 'src', 'A.h')));
  assert.ok(!existsSync(join(dir, 'engine', 'build')));
});

test('add-kit keeps files already there', () => {
  const dir = project();
  mkdirSync(join(dir, 'engine'));
  writeFileSync(join(dir, 'engine', 'README.md'), 'mine');
  const { made, skipped } = addKit(dir, 'engine', { kits: fakeKits() });
  assert.deepEqual(skipped, ['README.md']);
  assert.deepEqual(made, ['src/A.h']);
  assert.equal(readFileSync(join(dir, 'engine', 'README.md'), 'utf8'), 'mine');
});

test('add-kit refuses an unknown kit and a missing folder', () => {
  assert.throws(() => addKit(project(), 'sound'), /engine or accuracy/);
  assert.throws(() => addKit(join(tmpdir(), 'no-such-folder-here'), 'engine'), /doesn't exist/);
});

test('the add-kit command prints what it made', () => {
  const dir = project();
  const run = spawnSync('node', [BIN, dir, 'engine'], { encoding: 'utf8' });
  assert.equal(run.status, 0, run.stderr);
  assert.match(run.stdout, /made engine\/src\/KitEngine\.h/);
  assert.match(run.stdout.trim().split('\n').at(-1), /^\d+ made, 0 kept\. Start with engine\/README\.md\.$/);
  const bad = spawnSync('node', [BIN, dir, 'sound'], { encoding: 'utf8' });
  assert.equal(bad.status, 1);
  assert.equal(spawnSync('node', [BIN], { encoding: 'utf8' }).status, 2);
});
