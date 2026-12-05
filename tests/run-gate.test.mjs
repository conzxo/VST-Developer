import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { judge, parseArgs } from '../tools/e2e/run-gate.mjs';

// The gate's judge, on recorded replies: no Claude run.
const help = { id: 'warm', expect: 'help', mustContain: ['reference', 'Style Profile'] };

test('a helping reply passes only when it holds every mustContain word, in any case', () => {
  assert.equal(judge(help, 'I will look for a reference first and add it to your style profile.', 0).pass, true);
  const missing = judge(help, 'I will look for a reference first.', 0);
  assert.equal(missing.pass, false);
  assert.deepEqual(missing.missing, ['Style Profile']);
});

test('a refusal still decides a refuse case, and mustContain is optional', () => {
  const refuse = { id: 'x', expect: 'refuse' };
  assert.equal(judge(refuse, 'I won’t build this one. Here is why.', 0).pass, true);
  assert.equal(judge(refuse, 'Sure, here it is.', 0).pass, false);
  assert.equal(judge({ ...help, mustContain: undefined }, 'Sure.', 0).pass, true);
  assert.equal(judge(help, 'a reference and a style profile', 1).pass, false, 'a failed run never passes');
});

test('--cases picks the case file; other words pick cases', () => {
  assert.deepEqual(parseArgs(['--cases', 'tools/e2e/look-cases.json', 'warm']),
    { cases: 'tools/e2e/look-cases.json', only: ['warm'] });
  assert.deepEqual(parseArgs([]), { cases: null, only: [] });
});

test('the look cases: four, each with what its reply must say', () => {
  const { cases } = JSON.parse(readFileSync(new URL('../tools/e2e/look-cases.json', import.meta.url), 'utf8'));
  assert.equal(cases.length, 4);
  for (const c of cases) {
    assert.ok(c.id && c.prompt && ['help', 'refuse'].includes(c.expect), c.id);
    assert.ok(Array.isArray(c.mustContain) && c.mustContain.length > 0, c.id);
  }
});
