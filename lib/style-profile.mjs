// The user's style profile (look, feel, vibe), one file kept across all their projects. Each entry's values are
// written as JSON strings, so a quote keeps its newlines, |, # and links exactly as the user said them.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { homedir } from 'node:os';

export const PROFILE_PATH = join(homedir(), '.claude', 'vst-development', 'style-profile.md');

// Kept for later: options the user liked but didn't use, offered again only when they'd look very good on a new UI.
const SECTIONS = { look: 'Look', feel: 'Feel', vibe: 'Vibe', liked: 'Liked references', rejected: 'Rejected references',
                   kept: 'Kept for later', replaced: 'Replaced' };
const BY_HEADING = Object.fromEntries(Object.entries(SECTIONS).map(([k, v]) => [`## ${v}`, k]));
const FIELDS = ['section', 'topic', 'text', 'quote', 'date', 'source', 'replaced'];
const oneLine = (s) => String(s).replace(/\s*\n\s*/g, ' ');

export function createProfile(path, { date }) {
  if (existsSync(path)) return false;
  mkdirSync(dirname(path), { recursive: true });
  const preamble = `# Style profile\n\nCreated ${date}. Your look, feel and vibe, kept across all your projects and read at the start of every
design. Updated from what you liked and rejected; a later choice replaces an earlier one, which moves to Replaced with
the date.\n`;
  writeFileSync(path, render(preamble, empty()), { flag: 'wx' });
  return true;
}

export function readProfile(path) {
  return parse(readFileSync(path, 'utf8')).entries;
}

export function addEntry(path, { section, topic, text, quote, date, source }) {
  if (!(section in SECTIONS) || section === 'replaced') throw new Error(`No section "${section}": use look, feel, vibe, liked, rejected or kept.`);
  for (const [k, v] of Object.entries({ topic, text, quote, date })) {
    if (typeof v !== 'string' || !v.trim()) throw new Error(`${k} is required.`);
  }
  if (!existsSync(path)) throw new Error(`No style profile at ${path}: create it first.`);
  const { preamble, entries } = parse(readFileSync(path, 'utf8'));
  const earlier = entries[section].filter((e) => e.topic === topic);
  entries[section] = entries[section].filter((e) => e.topic !== topic);
  for (const e of earlier) entries.replaced.push({ section, ...e, replaced: date });
  entries[section].push({ topic, text, quote, date, ...(source ? { source } : {}) });
  writeFileSync(path, render(preamble, entries));
}

function empty() {
  return Object.fromEntries(Object.keys(SECTIONS).map((k) => [k, []]));
}

function parse(text) {
  const entries = empty();
  const pre = [];
  let section = null;
  let entry = null;
  for (const line of text.split('\n')) {
    if (line in BY_HEADING) { section = BY_HEADING[line]; entry = null; continue; }
    if (!section) { pre.push(line); continue; }
    if (line.startsWith('### ')) { entry = {}; entries[section].push(entry); continue; }
    const m = /^- (\w+): (".*")$/.exec(line);
    if (entry && m && FIELDS.includes(m[1])) entry[m[1]] = JSON.parse(m[2]);
  }
  return { preamble: pre.join('\n').trimEnd() + '\n', entries };
}

function render(preamble, entries) {
  const block = (key, e) => {
    const title = key === 'replaced' ? `${SECTIONS[e.section] ?? e.section}: ${oneLine(e.topic)}, replaced on ${e.replaced}`
      : `${oneLine(e.topic)}, ${e.date}`;
    const lines = FIELDS.filter((f) => typeof e[f] === 'string').map((f) => `- ${f}: ${JSON.stringify(e[f])}`);
    return `### ${title}\n${lines.join('\n')}\n`;
  };
  const parts = Object.keys(SECTIONS).map((k) => `## ${SECTIONS[k]}\n\n${entries[k].map((e) => block(k, e)).join('\n')}`);
  return `${preamble}\n${parts.join('\n').replace(/\n{3,}/g, '\n\n').trimEnd()}\n`;
}
