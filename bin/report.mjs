#!/usr/bin/env node
import { writeFileSync, mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { spawn } from 'node:child_process';
import { gather, renderReport } from '../lib/report.mjs';

const args = process.argv.slice(2);
const dir = resolve(args.find((a) => !a.startsWith('--')) ?? '.');
const data = gather(dir);
if (data.problems.length) {
  console.log('The status table needs fixing first:');
  for (const p of data.problems) console.log(`- ${p}`);
  process.exit(1);
}
const out = join(dir, 'docs/00-project/REPORT.html');
mkdirSync(join(dir, 'docs/00-project'), { recursive: true });
writeFileSync(out, renderReport(data));
writeFileSync(join(dir, 'docs/00-project/report-history.json'), `${JSON.stringify(data.history, null, 2)}\n`);
console.log(out);
if (args.includes('--open')) {
  const [cmd, cmdArgs] = process.platform === 'darwin' ? ['open', [out]]
    : process.platform === 'win32' ? ['cmd', ['/c', 'start', '""', out]] : ['xdg-open', [out]];
  spawn(cmd, cmdArgs, { stdio: 'ignore', detached: true }).unref();
}
