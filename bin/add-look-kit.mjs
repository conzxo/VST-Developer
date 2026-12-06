#!/usr/bin/env node
import { resolve } from 'node:path';
import { addLookKit } from '../lib/kit.mjs';

const args = process.argv.slice(2);
const at = args.indexOf('--demo');
const demo = at >= 0 ? args[at + 1] : undefined;
const dir = args.find((a, i) => !a.startsWith('--') && (at < 0 || i !== at + 1));
if (!dir || (at >= 0 && !demo)) {
  console.error('Usage: node bin/add-look-kit.mjs <project folder> [--demo pedal|wedge|keyboard]');
  process.exit(2);
}
try {
  const { made, skipped } = addLookKit(resolve(dir), { demo });
  for (const f of made) console.log(`made look/${f}`);
  for (const f of skipped) console.log(`kept look/${f} (already there)`);
  console.log(`${made.length} made, ${skipped.length} kept. Start with look/README.md.`);
} catch (err) {
  console.error(err.message);
  process.exit(1);
}
