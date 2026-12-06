#!/usr/bin/env node
// The user's style profile. Writes only the one file.
//   node bin/style-profile.mjs create --yes [--file <path>]
//   node bin/style-profile.mjs add --section look|feel|vibe|liked|rejected|kept --topic <t> --text <t> --quote <q> [--source <url>] [--file <path>]
//   node bin/style-profile.mjs show [--file <path>]
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { PROFILE_PATH, createProfile, addEntry } from '../lib/style-profile.mjs';

const [cmd, ...rest] = process.argv.slice(2);
const opts = {};
for (let i = 0; i < rest.length; i += 1) {
  const a = rest[i];
  if (a === '--yes') opts.yes = true;
  else if (a.startsWith('--') && i + 1 < rest.length) { opts[a.slice(2)] = rest[i + 1]; i += 1; }
  else { console.log(`Not understood: ${a}`); process.exit(2); }
}
const file = opts.file ? resolve(opts.file) : PROFILE_PATH;
const today = new Date().toISOString().slice(0, 10);

if (cmd === 'create') {
  if (!opts.yes) {
    console.log('Ask the user first: the profile lives outside the project.');
    process.exit(1);
  }
  console.log(createProfile(file, { date: today }) ? `Created ${file}` : `Already there, left as it is: ${file}`);
} else if (cmd === 'add') {
  try {
    addEntry(file, { section: opts.section, topic: opts.topic, text: opts.text, quote: opts.quote, date: today,
                     source: opts.source });
  } catch (e) {
    console.log(e.message);
    process.exit(1);
  }
  console.log(`Added to ${opts.section}: ${opts.topic} (${file})`);
} else if (cmd === 'show') {
  if (!existsSync(file)) {
    console.log(`No style profile yet at ${file}.`);
    process.exit(1);
  }
  process.stdout.write(readFileSync(file, 'utf8'));
} else {
  console.log('usage: node bin/style-profile.mjs create --yes | add --section ... --topic ... --text ... --quote ... | show  [--file <path>]');
  process.exit(2);
}
