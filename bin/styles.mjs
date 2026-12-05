#!/usr/bin/env node
// Styles made from references. The library is private (outside the project); promote writes a cleaned copy into the
// plugin's styles, and only when the user says to ship it.
//   node bin/styles.mjs new <slug> --title <t> [--yes] [--dir <p>]
//   node bin/styles.mjs list [--dir <p>] [--ui <p>]
//   node bin/styles.mjs check <slug> [--dir <p>]
//   node bin/styles.mjs promote <slug> --as <plain-slug> --title <t> [--dir <p>] [--ui <p>] [--names <file>]
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { LIBRARY_DIR, SLUG, newStyle, listStyles, checkStyle, promoteStyle } from '../lib/styles.mjs';
import { loadPatterns } from '../lib/names.mjs';

const repo = fileURLToPath(new URL('..', import.meta.url));
const USAGE = 'usage: node bin/styles.mjs new <slug> --title <t> [--yes] | list | check <slug> | '
  + 'promote <slug> --as <plain-slug> --title <t> [--names <file>]  [--dir <p>] [--ui <p>]';

const [cmd, ...rest] = process.argv.slice(2);
const opts = {};
const args = [];
for (let i = 0; i < rest.length; i += 1) {
  const a = rest[i];
  if (a === '--yes') opts.yes = true;
  else if (a.startsWith('--') && i + 1 < rest.length) { opts[a.slice(2)] = rest[i + 1]; i += 1; }
  else if (!a.startsWith('--')) args.push(a);
  else { console.log(`Not understood: ${a}`); process.exit(2); }
}
const dir = opts.dir ? resolve(opts.dir) : LIBRARY_DIR;
const ui = opts.ui ? resolve(opts.ui) : join(repo, 'skills', 'look', 'reference', 'ui');
const now = new Date();
const pad = (n) => String(n).padStart(2, '0');
const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`; // the user's own day
const fail = (msg) => { console.log(msg); process.exit(1); };
const styleText = (slug) => {
  if (!SLUG.test(slug)) fail(`"${slug}" isn't a slug: use lowercase words joined by single hyphens.`);
  const path = join(dir, `${slug}.md`);
  if (!existsSync(path)) fail(`No style ${slug} in ${dir}.`);
  return readFileSync(path, 'utf8');
};

try {
  if (cmd === 'new' && args.length === 1 && opts.title) {
    console.log(`Made ${newStyle(dir, args[0], { title: opts.title, date: today, yes: opts.yes })}`);
  } else if (cmd === 'list') {
    for (const s of listStyles({ dir, ui })) {
      console.log(`${s.slug}  ${s.private ? 'private' : 'shipped'}  ${s.title}: ${s.summary}`);
    }
  } else if (cmd === 'check' && args.length === 1) {
    const problems = checkStyle(styleText(args[0]));
    if (problems.length) fail(problems.join('\n'));
    console.log(`${args[0]} passes.`);
  } else if (cmd === 'promote' && args.length === 1 && opts.as && opts.title) {
    // An installed copy lives in the plugin cache, which an update replaces: a style promoted there would vanish.
    if (!opts.ui && /[\\/]\.claude[\\/]plugins[\\/]cache[\\/]/.test(repo)) {
      fail('This is an installed copy of the plugin: promote into the plugin\'s own source folder with --ui <its skills/look/reference/ui>.');
    }
    const names = opts.names ? resolve(opts.names) : join(repo, 'banned-names.json');
    const patterns = existsSync(names) ? loadPatterns(names) : [];
    if (opts.names && !existsSync(names)) fail(`No list of banned names at ${names}.`);
    console.log(`Promoted to ${promoteStyle(styleText(args[0]), { slug: opts.as, title: opts.title, ui, patterns })}`);
  } else {
    console.log(USAGE);
    process.exit(2);
  }
} catch (e) {
  fail(e.message);
}
