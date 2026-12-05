import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { readSkill, checkSkill } from '../lib/skills.mjs';

const dir = fileURLToPath(new URL('../skills/fix', import.meta.url));
const ref = (f) => readFileSync(`${dir}/reference/${f}`, 'utf8');

test('fix passes the skill shape check', () => {
  assert.deepEqual(checkSkill(readSkill(dir), dir), []);
});

test('the fix log is searched before the method starts', () => {
  const body = readSkill(dir).body;
  assert.ok(body.indexOf('FIX-LOG') >= 0 && body.indexOf('FIX-LOG') < body.indexOf('1. '), 'FIX-LOG must come before step 1');
});

test("the user's own fix is tested before Claude's theory", () => {
  assert.match(readSkill(dir).body, /before your own theory/);
});

test('the method page keeps its hard lessons', () => {
  const m = ref('method.md');
  for (const w of ['shipping path', 'sample', 'reverted']) assert.match(m, new RegExp(w));
});

test("studio hands bugs to fix", () => {
  const handoff = readFileSync(fileURLToPath(new URL('../skills/studio/reference/handoff.md', import.meta.url)), 'utf8');
  assert.match(handoff, /\|\s*`fix`\s*\|/);
});
