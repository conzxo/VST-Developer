#!/usr/bin/env node
// Puts the engine kit or the accuracy kit into a project, never overwriting a file that's there.
//   node bin/add-kit.mjs <project folder> engine|accuracy
import { resolve } from 'node:path';
import { addKit } from '../lib/kit.mjs';

const [dir, name, ...rest] = process.argv.slice(2);
if (!dir || !name || rest.length) {
  console.error('Usage: node bin/add-kit.mjs <project folder> engine|accuracy');
  process.exit(2);
}
try {
  const { made, skipped } = addKit(resolve(dir), name);
  for (const f of made) console.log(`made ${name}/${f}`);
  for (const f of skipped) console.log(`kept ${name}/${f} (already there)`);
  console.log(`${made.length} made, ${skipped.length} kept. Start with ${name}/README.md.`);
} catch (err) {
  console.error(err.message);
  process.exit(1);
}
