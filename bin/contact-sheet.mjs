#!/usr/bin/env node
// Writes one round of the reference hunt: node bin/contact-sheet.mjs <candidates.json> <projectDir>
// The page shows each picture from its source; no image is saved.
import { readFileSync, writeFileSync, appendFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { checkCandidates, renderContactSheet } from '../lib/contact-sheet.mjs';

const [json, project] = process.argv.slice(2);
if (!json || !project) {
  console.log('usage: node bin/contact-sheet.mjs <candidates.json> <projectDir>');
  process.exit(2);
}
let data;
try { data = JSON.parse(readFileSync(json, 'utf8')); } catch (e) {
  console.log(`Can't read ${json}: ${e.message}`);
  process.exit(1);
}
const problems = checkCandidates(data);
if (problems.length) {
  console.log('The candidates need fixing first:');
  for (const p of problems) console.log(`- ${p}`);
  process.exit(1);
}

const refs = join(resolve(project), 'docs/90-reference/references');
const out = join(refs, `round-${data.round}.html`);
if (existsSync(out)) {
  console.log(`Round ${data.round} is already there: ${out}. Write this one as round ${data.round + 1}.`);
  process.exit(1);
}
mkdirSync(refs, { recursive: true });
writeFileSync(out, renderContactSheet(data), { flag: 'wx' });

const log = join(refs, 'HUNT-LOG.md');
const line = (s) => String(s).replace(/\s*\n\s*/g, ' ');
if (!existsSync(log)) writeFileSync(log, '# Reference hunt log\n\nOne entry per round: when, what the user described, and the searches run.\n');
const date = new Date().toISOString().slice(0, 10);
appendFileSync(log, `\n## Round ${data.round}, ${date}\n\nDescribed: ${line(data.description)}\n\nSearches:\n${data.searches.map((s) => `- ${line(s)}`).join('\n')}\n\nSheet: round-${data.round}.html (${data.candidates.length} candidates)\n`);
console.log(out);
