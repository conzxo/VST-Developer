import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { readSkill, checkSkill } from '../lib/skills.mjs';

const dir = fileURLToPath(new URL('../skills/studio', import.meta.url));
const ref = (f) => readFileSync(`${dir}/reference/${f}`, 'utf8');

test('studio passes the skill shape check', () => {
  assert.deepEqual(checkSkill(readSkill(dir), dir), []);
});

test('the body runs gate, setup, design, plan, hand-off, report in that order', () => {
  const body = readSkill(dir).body;
  const at = ['## The gate', '## Set up the project', '## Design first', '## A plan for every task', '## Hand off by area', '## Report'].map((h) => body.indexOf(h));
  assert.ok(at.every((i) => i >= 0), `missing a heading: ${at}`);
  assert.deepEqual([...at].sort((a, b) => a - b), at);
  assert.match(body, /setup-project\.mjs/);
  assert.match(body, /style-profile\.md/);
});

test('the gate refuses gimmicks in one plain sentence', () => {
  const gate = ref('gate.md');
  assert.ok(gate.includes("I won't build this one."));
  assert.match(gate, /floating/i);
  assert.match(gate, /meme/i);
  assert.match(gate, /motion that tells you something/i);
});

test('every skill named in the hand-off table exists', () => {
  const rows = ref('handoff.md').split('\n').filter((l) => /^\|\s*[^|-]/.test(l) && !/\|\s*Skill\s*\|/.test(l));
  for (const row of rows) {
    const skill = row.split('|')[2].trim().replace(/`/g, '');
    assert.ok(existsSync(fileURLToPath(new URL(`../skills/${skill}/SKILL.md`, import.meta.url))), skill);
  }
});

test('organizing and report pages carry their key rules', () => {
  assert.match(ref('organizing.md'), /Resume here/);
  const report = ref('report.md');
  assert.match(report, /--open/);
  assert.match(report, /away/i);
});

test("SKILL.md itself carries the refusal's exact opening sentence", () => {
  assert.ok(readSkill(dir).body.includes("I won't build this one."));
});
