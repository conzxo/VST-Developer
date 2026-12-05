#!/usr/bin/env node
import { resolve } from 'node:path';
import { setupProject } from '../lib/setup.mjs';

const args = process.argv.slice(2);
const at = args.indexOf('--name');
const name = at >= 0 ? args[at + 1] : undefined;
const dir = args.find((a, i) => !a.startsWith('--') && i !== at + 1);
if (!dir || !name) {
  console.error('Usage: node bin/setup-project.mjs <folder> --name "<Plugin name>"');
  process.exit(2);
}
try {
  const { made, skipped } = setupProject(resolve(dir), { name, date: new Date().toLocaleDateString('en-CA') });
  for (const f of made) console.log(`made ${f}`);
  for (const f of skipped) console.log(`kept ${f} (already there)`);
  console.log(`${made.length} made, ${skipped.length} kept. Start with ${name}.md.`);
} catch (err) {
  console.error(err.message);
  process.exit(1);
}
