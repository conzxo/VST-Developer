import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { parseConstants } from '../kit/look/viewer/constants.js';

const header = fileURLToPath(new URL('../kit/look/ViewConstants.h', import.meta.url));
const pyReader = fileURLToPath(new URL('../kit/look/constants.py', import.meta.url));
const hasPython = spawnSync('python3', ['--version']).status === 0;

test('the real header parses: plain numbers, arrays, two names on one line', () => {
  const c = parseConstants(readFileSync(header, 'utf8'));
  assert.equal(c.kFovYDeg, 18);
  assert.equal(c.kWindowW, 560);
  assert.equal(c.kWindowH, 640);
  assert.deepEqual(c.kBackdropSRGB, [0.859, 0.851, 0.855]);
  assert.equal(c.kKeyIntensity, 0.55);
  assert.equal(c.kFill, 0.338);
  assert.equal(c.kFillZenith, 0.202);
  assert.equal(c.kFloorAlbedo, 0.935);
  assert.ok(Math.abs(c.kKnobPerPt - 0.9 / 127) < 1e-7);
  assert.equal(c.kDipTravelMm, undefined);
});

test('a constexpr line that does not parse is an error naming its line', () => {
  assert.throws(() => parseConstants('// ok\ninline constexpr float kBad = two;\n'), /line 2/);
});

test('the Python reader agrees with the page reader', { skip: !hasPython && 'needs python3' }, () => {
  const r = spawnSync('python3', ['-I', pyReader, header], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(JSON.parse(r.stdout), parseConstants(readFileSync(header, 'utf8')));
});

test('the Python reader also names a bad line', { skip: !hasPython && 'needs python3' }, () => {
  const r = spawnSync('python3', ['-I', '-c', `import sys; sys.path.insert(0, ${JSON.stringify(fileURLToPath(new URL('../kit/look', import.meta.url)))}); import constants; constants.parse_constants("x\\ninline constexpr int kN = ;\\n")`], { encoding: 'utf8' });
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /line 2/);
});
