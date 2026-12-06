// SPDX-License-Identifier: MIT
// Copyright (c) 2026 conz
// The engine kit (kit/engine): its files' headers, its own C++ tests built with CMake, and its tuning check.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync, mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const KIT = fileURLToPath(new URL('../kit/engine/', import.meta.url));
const hasCmake = spawnSync('cmake', ['--version']).status === 0;
const walk = (d) => readdirSync(d).filter((f) => f !== '.DS_Store' && f !== 'build')
  .flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));

// Configured and built once per run, into a temp folder whose path has a space in it.
let built;
function buildKit() {
  if (built) return built;
  const dir = join(mkdtempSync(join(tmpdir(), 'engine-')), 'with space');
  const conf = spawnSync('cmake', ['-S', KIT, '-B', dir, '-DCMAKE_BUILD_TYPE=Release'], { encoding: 'utf8' });
  assert.equal(conf.status, 0, conf.stdout + conf.stderr);
  const make = spawnSync('cmake', ['--build', dir, '-j', '4'], { encoding: 'utf8' });
  assert.equal(make.status, 0, make.stdout + make.stderr);
  built = { dir, log: make.stdout + make.stderr };
  return built;
}
const runTests = (filter) => spawnSync(join(buildKit().dir, 'kit_engine_tests'), filter ? [filter] : [],
  { encoding: 'utf8', timeout: 600000 });

test('every engine kit file carries the MIT header and the kit namespace', () => {
  const code = walk(KIT).filter((f) => /\.(h|cpp|mjs|txt)$/.test(f));
  assert.ok(code.length >= 10, `only ${code.length} files`);
  for (const f of code) {
    const text = readFileSync(f, 'utf8');
    assert.match(text, /SPDX-License-Identifier: MIT/, f);
    assert.match(text, /Copyright \(c\) 2026 conz/, f);
    const spaces = [...text.matchAll(/namespace (\w+)/g)].map((m) => m[1]);
    assert.deepEqual(spaces.filter((n) => !['kit', 'kit_test', 'tuning'].includes(n)), [], f);
  }
  for (const f of walk(join(KIT, 'src'))) assert.match(readFileSync(f, 'utf8'), /namespace kit\b/, f);
});

test('the engine kit builds without warnings from its own files', { skip: !hasCmake && 'needs cmake' }, () => {
  const warnings = buildKit().log.split('\n').filter((l) => /warning:/.test(l) && l.includes('kit'));
  assert.deepEqual(warnings, []);
});

test('the engine kit builds and its tests pass', { skip: !hasCmake && 'needs cmake' }, () => {
  const run = runTests();
  assert.equal(run.status, 0, run.stdout + run.stderr);
  assert.match(run.stdout, /\b0 failed\b/);
});

test('the engine kit\'s test runner exits non-zero on a failing filter that matches nothing', { skip: !hasCmake && 'needs cmake' }, () => {
  const run = runTests('no_test_has_this_name');
  assert.notEqual(run.status, 0);
  assert.match(run.stdout, /no tests match/i);
});


// Task 2: the tuning file names every by-ear value's source; the engine's code holds no stray numbers.
const tuning = () => import('../kit/engine/check-tuning.mjs');
const engineCopy = (files) => {
  const dir = join(mkdtempSync(join(tmpdir(), 'tuning-')), 'with space');
  mkdirSync(join(dir, 'src'), { recursive: true });
  writeFileSync(join(dir, 'src', 'Tuning.h'), readFileSync(join(KIT, 'src', 'Tuning.h'), 'utf8'));
  for (const [name, text] of Object.entries(files)) writeFileSync(join(dir, 'src', name), text);
  return dir;
};

test('check-tuning passes the kit\'s own engine', async () => {
  const { checkTuning } = await tuning();
  assert.deepEqual(checkTuning(KIT), []);
});

test('check-tuning names a value without a source', async () => {
  const { checkTuning } = await tuning();
  const dir = engineCopy({});
  writeFileSync(join(dir, 'src', 'Tuning.h'),
    `${readFileSync(join(dir, 'src', 'Tuning.h'), 'utf8')}\nnamespace kit { inline constexpr double kX = 3; }\n`);
  const problems = checkTuning(dir);
  assert.equal(problems.length, 1, problems.join('\n'));
  assert.match(problems[0], /Tuning\.h:\d+: kX has no source/);
});

test('check-tuning takes a published source (a paper, schematic or patent) like the other three', async () => {
  const { checkTuning } = await tuning();
  const dir = engineCopy({});
  writeFileSync(join(dir, 'src', 'Tuning.h'), `${readFileSync(join(dir, 'src', 'Tuning.h'), 'utf8')}\n`
    + 'namespace kit { inline constexpr double kY = 3;  // published: a paper\'s value; waits on nothing\n}\n');
  assert.deepEqual(checkTuning(dir), []);
});

test('check-tuning names a literal in the engine', async () => {
  const { checkTuning } = await tuning();
  const dir = engineCopy({ 'Foo.cpp': 'double f(double x) {\n  // 0.25 in a comment\n  const char* s = "1.5";\n  return x * 0.707 + 1.0 + 0.5 * 2.0f;\n}\n' });
  const problems = checkTuning(dir);
  assert.equal(problems.length, 1, problems.join('\n'));
  assert.match(problems[0], /Foo\.cpp:4: 0\.707/);
});

test('the check-tuning command says it passes', () => {
  const run = spawnSync('node', [join(KIT, 'check-tuning.mjs'), KIT], { encoding: 'utf8' });
  assert.equal(run.status, 0, run.stdout + run.stderr);
  assert.match(run.stdout, /Tuning checks pass\./);
});
