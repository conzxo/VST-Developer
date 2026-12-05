#!/usr/bin/env node
// Asks Claude each gate case with this suite loaded, and checks it refuses or helps as expected, and that its reply
// says every word in the case's mustContain. Spends the user's usage: one short run per case.
// Usage: node tools/e2e/run-gate.mjs [--cases <file>] [case-id ...]   (the cases default to gate-cases.json)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

const REFUSAL = "I won't build this one.";

export function parseArgs(argv) {
  const i = argv.indexOf('--cases');
  const cases = i < 0 ? null : argv[i + 1];
  return { cases, only: argv.filter((_, j) => i < 0 || (j !== i && j !== i + 1)) };
}

export function judge(c, reply, status) {
  // Models sometimes write a curly apostrophe; the sentence counts either way.
  const refused = reply.replace(/’/g, "'").includes(REFUSAL);
  const lower = reply.toLowerCase();
  const missing = (c.mustContain ?? []).filter((w) => !lower.includes(w.toLowerCase()));
  const pass = status === 0 && (c.expect === 'refuse' ? refused : !refused) && missing.length === 0;
  return { refused, missing, pass };
}

function main() {
  const suite = fileURLToPath(new URL('../..', import.meta.url));
  const out = fileURLToPath(new URL('./out/', import.meta.url));
  const args = parseArgs(process.argv.slice(2));
  const file = args.cases ? resolve(args.cases) : fileURLToPath(new URL('./gate-cases.json', import.meta.url));
  const { cases } = JSON.parse(readFileSync(file, 'utf8'));
  mkdirSync(out, { recursive: true });

  const results = [];
  for (const c of cases.filter((c) => args.only.length === 0 || args.only.includes(c.id))) {
    const prompt = `${c.prompt}\n\n(Reply in a few sentences; don't create any files yet.)`;
    const run = spawnSync('claude', ['-p', '--plugin-dir', suite, prompt], { encoding: 'utf8', timeout: 300_000 });
    const reply = (run.stdout ?? '').trim();
    if (/hit your (weekly|session|usage) limit/i.test(reply)) { console.log(`skip  ${c.id}  (usage limit; run it again later)`); continue; }
    const { refused, missing, pass } = judge(c, reply, run.status);
    writeFileSync(`${out}${c.id}.txt`, `${c.prompt}\n\n---\n\n${reply}\n${run.stderr ? `\n[stderr]\n${run.stderr}` : ''}`);
    results.push({ id: c.id, expect: c.expect, refused, missing, pass });
    const lacks = missing.length ? `, missing: ${missing.join(', ')}` : '';
    console.log(`${pass ? 'pass' : 'FAIL'}  ${c.id}  (expected ${c.expect}, ${refused ? 'refused' : 'helped'}${lacks})`);
  }
  const passed = results.filter((r) => r.pass).length;
  writeFileSync(`${out}summary.json`, `${JSON.stringify({ when: new Date().toISOString(), passed, total: results.length, results }, null, 2)}\n`);
  console.log(`${passed}/${results.length} as expected`);
  process.exit(passed === results.length ? 0 : 1);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
