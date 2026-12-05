import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseStatus, rescore } from '../lib/status.mjs';

const CLEAN = `# Status

Updated: 2026-12-04

| Part | Weight | Done % | Points | State | Where its truth lives |
|---|---|---|---|---|---|
| Design | 10 | 100 | 10.0 | approved | docs/01-design/d.md |
| Engine | 90 | 50 | 45.0 | building | tests/engine.test.mjs |

**Total: 55.0 / 100**
`;
const one = (md) => parseStatus(md).problems;

test('a clean table parses with no problems', () => {
  const s = parseStatus(CLEAN);
  assert.equal(s.updated, '2026-12-04');
  assert.equal(s.total, 55);
  assert.deepEqual(s.parts[1], { part: 'Engine', weight: 90, done: 50, points: 45, state: 'building', truth: 'tests/engine.test.mjs' });
  assert.deepEqual(s.problems, []);
});

test('CRLF, extra spaces and % signs are accepted', () => {
  const md = CLEAN.replace('| Engine | 90 | 50 |', '|  Engine  |  90 |  50% |').replace(/\n/g, '\r\n');
  const s = parseStatus(md);
  assert.equal(s.parts[1].done, 50);
  assert.deepEqual(s.problems, []);
});

test('weights not adding to 100 is a problem', () => {
  assert.ok(one(CLEAN.replace('| Engine | 90 | 50 | 45.0', '| Engine | 80 | 50 | 40.0').replace('55.0', '50.0')).some((p) => /weights/i.test(p)));
});

test('points that are not weight times done is a problem', () => {
  assert.ok(one(CLEAN.replace('45.0 | building', '44.0 | building').replace('55.0', '54.0')).some((p) => /Engine.*points/i.test(p)));
});

test('a done percent outside 0 to 100 is a problem', () => {
  assert.ok(one(CLEAN.replace('| 100 | 10.0 |', '| 120 | 12.0 |')).some((p) => /Design.*0.*100/i.test(p)));
});

test('a percent above zero with no evidence is a problem', () => {
  assert.ok(one(CLEAN.replace(' tests/engine.test.mjs |', '  |')).some((p) => /evidence/i.test(p)));
});

test('a missing or wrong total is a problem', () => {
  assert.ok(one(CLEAN.replace('**Total: 55.0 / 100**', '')).some((p) => /total/i.test(p)));
  assert.ok(one(CLEAN.replace('55.0 / 100', '60.0 / 100')).some((p) => /total/i.test(p)));
});

test('no Updated date is a problem', () => {
  const s = parseStatus(CLEAN.replace('Updated: 2026-12-04\n', ''));
  assert.equal(s.updated, null);
  assert.ok(s.problems.some((p) => /Updated/.test(p)));
});

test('rescore recomputes points and the total', () => {
  const { parts, total } = rescore([{ part: 'A', weight: 15, done: 44 }, { part: 'B', weight: 85, done: 10 }]);
  assert.deepEqual(parts.map((p) => p.points), [6.6, 8.5]);
  assert.equal(total, 15.1);
});

test("the project template's table is clean", () => {
  const md = readFileSync(new URL('../templates/project/docs/00-project/STATUS-AT-A-GLANCE.md', import.meta.url), 'utf8');
  assert.deepEqual(parseStatus(md.replace('{{DATE}}', '2026-12-04')).problems, []);
});

test('a table written by rescore always passes the check, including halves that round up', () => {
  const { parts, total } = rescore([{ part: 'A', weight: 15, done: 85, state: 's', truth: 't' }, { part: 'B', weight: 85, done: 5, state: 's', truth: 't' }]);
  const md = `Updated: 2026-12-04\n\n| Part | Weight | Done % | Points | State | Where its truth lives |\n|---|---|---|---|---|---|\n${parts.map((p) => `| ${p.part} | ${p.weight} | ${p.done} | ${p.points.toFixed(1)} | ${p.state} | ${p.truth} |`).join('\n')}\n\n**Total: ${total.toFixed(1)} / 100**\n`;
  assert.deepEqual(parseStatus(md).problems, []);
});

test('words, blanks and negatives in number cells are problems, not NaN', () => {
  assert.ok(one(CLEAN.replace('| Design | 10 |', '| Design | ten |')).some((p) => /Design.*number/i.test(p)));
  assert.ok(one(CLEAN.replace('45.0 | building', 'abc | building')).some((p) => /Engine.*number/i.test(p)));
  assert.ok(one(CLEAN.replace('| Design | 10 | 100 | 10.0 |', '| Design | -10 | 100 | -10.0 |').replace('| Engine | 90 | 50 | 45.0', '| Engine | 110 | 50 | 55.0').replace('55.0 / 100', '45.0 / 100')).some((p) => /Design.*negative/i.test(p)));
});
