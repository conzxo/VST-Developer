// SPDX-License-Identifier: MIT
// Copyright (c) 2026 conz
// The accuracy kit (kit/accuracy): its Python tests on synthetic signals, its files' headers, and the validators.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { hasScipy, py } from './helpers/python.mjs';

const KIT = fileURLToPath(new URL('../kit/accuracy/', import.meta.url));
const walk = (d) => readdirSync(d).filter((f) => f !== '.DS_Store' && f !== '__pycache__')
  .flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));

test('every accuracy kit file carries the MIT header', () => {
  for (const f of walk(KIT).filter((p) => /\.(py|mjs|md)$/.test(p))) {
    const text = readFileSync(f, 'utf8');
    assert.match(text, /SPDX-License-Identifier: MIT/, f);
    assert.match(text, /Copyright \(c\) 2026 conz/, f);
  }
});

test('the accuracy kit\'s Python tests pass', { skip: !hasScipy && 'needs python3 with numpy and scipy' }, () => {
  const run = py(['-m', 'unittest', 'discover', '-s', join(KIT, 'tests'), '-t', KIT], { cwd: KIT, timeout: 600000 });
  assert.equal(run.status, 0, run.stdout + run.stderr);
  assert.match(run.stderr, /\nOK/);
});


// Task 10: the validators. Apple's auval on the registered Audio Unit, Steinberg's validator on a .vst3.
const validate = () => import('../kit/accuracy/validate.mjs');
const CONFIG = fileURLToPath(new URL('../kit/look/plugin-window/config.h', import.meta.url));

test('readPlugConfig reads the demo pedal\'s identity', async () => {
  const { readPlugConfig } = await validate();
  assert.deepEqual(readPlugConfig(readFileSync(CONFIG, 'utf8')), { name: 'KitPedal', type: 0, uniqueId: 'KtPd', mfrId: 'LkKt', midiIn: false });
});

test('readPlugConfig names a missing field', async () => {
  const { readPlugConfig } = await validate();
  assert.throws(() => readPlugConfig('#define PLUG_NAME "X"\n#define PLUG_TYPE 1\n'), /PLUG_UNIQUE_ID/);
});

test('auvalArgs picks the Audio Unit type from PLUG_TYPE', async () => {
  const { auvalArgs } = await validate();
  assert.deepEqual(auvalArgs({ type: 0, uniqueId: 'KtPd', mfrId: 'LkKt' }), ['-v', 'aufx', 'KtPd', 'LkKt']);
  assert.equal(auvalArgs({ type: 1, uniqueId: 'Abcd', mfrId: 'Efgh' })[1], 'aumu');
  assert.equal(auvalArgs({ type: 2, uniqueId: 'Abcd', mfrId: 'Efgh' })[1], 'aumi');
  // iPlug2 registers an effect that takes MIDI in as a music effect, and auval only finds it under that type.
  assert.equal(auvalArgs({ type: 0, midiIn: true, uniqueId: 'Abcd', mfrId: 'Efgh' })[1], 'aumf');
  const { readPlugConfig } = await validate();
  assert.equal(readPlugConfig('#define PLUG_NAME "X"\n#define PLUG_TYPE 0\n#define PLUG_UNIQUE_ID \'Abcd\'\n'
    + '#define PLUG_MFR_ID \'Efgh\'\n#define PLUG_DOES_MIDI_IN 1\n').midiIn, true);
});

test('parseAuval reads a pass and a failure', async () => {
  const { parseAuval } = await validate();
  assert.deepEqual(parseAuval('...\n* * PASS\n--------------------------------------------------\nAU VALIDATION SUCCEEDED.\n'),
    { passed: true, line: 'AU VALIDATION SUCCEEDED.' });
  const bad = parseAuval('ERROR: Cannot get Component\'s Name strings\nAU VALIDATION FAILED: CORRECT THE ERRORS ABOVE.\n');
  assert.equal(bad.passed, false);
  assert.match(bad.line, /FAILED/);
  assert.equal(parseAuval('').passed, false);
});

test('parseVst3Validator reads the result line', async () => {
  const { parseVst3Validator } = await validate();
  assert.deepEqual(parseVst3Validator('...\nResult: 42 tests passed, 0 tests failed\n'), { passed: true, passedCount: 42, failedCount: 0 });
  assert.deepEqual(parseVst3Validator('Result: 40 tests passed, 2 tests failed'), { passed: false, passedCount: 40, failedCount: 2 });
  assert.equal(parseVst3Validator('crashed').passed, false);
});

test('validate.mjs names where the VST3 validator comes from when it is missing', () => {
  const run = spawnSync('node', [join(KIT, 'validate.mjs'), '--config', CONFIG, '--vst3', '/nonexistent/KitPedal.vst3',
    '--validator', '/nonexistent/validator'], { encoding: 'utf8' });
  assert.equal(run.status, 2, run.stdout + run.stderr);
  assert.match(run.stdout + run.stderr, /VST3 SDK/);
});
