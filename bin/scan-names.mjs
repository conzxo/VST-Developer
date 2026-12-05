#!/usr/bin/env node
// node bin/scan-names.mjs [folder] [--names <file>]
// Lists every banned name in the files that would be published (git's view, ignored files left out). Exit 1 on any.
// The list is <folder>/banned-names.json unless --names says otherwise; keep it git-ignored so it never ships.
import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { loadPatterns, publishableFiles, scanTree } from '../lib/names.mjs';

const args = process.argv.slice(2);
const at = args.indexOf('--names');
const namesFile = at >= 0 ? args.splice(at, 2)[1] : null;
const root = resolve(args[0] ?? process.cwd());
const list = namesFile ? resolve(namesFile) : join(root, 'banned-names.json');
if (!existsSync(list)) {
  console.error(`No list of banned names at ${list}. Make one (see the README), or pass --names <file>.`);
  process.exit(2);
}
try {
  const hits = scanTree(root, loadPatterns(list));
  for (const h of hits) console.log(`${h.file}:${h.line}  ${h.label}  "${h.match}"`);
  if (hits.length) {
    console.log(`${hits.length} banned name${hits.length === 1 ? '' : 's'} found. Nothing may be published until they're gone.`);
    process.exit(1);
  }
  console.log(`No banned names in ${publishableFiles(root).length} files.`);
} catch (e) {
  console.error(e.message);
  process.exit(2);
}
