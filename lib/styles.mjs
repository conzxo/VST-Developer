// Styles made from references: one file per subject in the user's private library, the sections every style has, the
// check that keeps a style honest (every fact says where it came from, the layout is patterns, never coordinates), and
// the cleaned copy that ships only on the user's word.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync, unlinkSync } from 'node:fs';
import { join } from 'node:path';
import { homedir } from 'node:os';
import { scanText } from './names.mjs';

export const LIBRARY_DIR = join(homedir(), '.claude', 'vst-development', 'styles');

export const SECTIONS = ['The whole look', 'Materials and textures', 'Light', 'Layout, as patterns', 'Every part',
  'Building it', 'Still to measure'];

const FROM = new Set(['maker', 'measured', 'read']);
const TABLES = ['Materials and textures', 'Every part'];
const COORDINATES = [/\b[uv]\s*0?\.\d/, /\d\s*px\b/];

export function template({ title, date }) {
  return `# Style: ${title}

Made: ${date}
Sources:
Names:

## The whole look

What it is, in two or three sentences. Then "What makes it feel real", a short list.

## Materials and textures

| Surface | Finish | Numbers | From |
|---|---|---|---|

## Light

The kit's light setup it reads best under, and any measured brightness.

## Layout, as patterns

Zones, order, rows, grouping and spacing, in words and ratios. No positions.

## Every part

| Part | Style | Size | From |
|---|---|---|---|

## Building it

The kit's named finish for each part, the light setup, the screen and LED kinds.

## Still to measure

What the photos haven't settled yet.
`;
}

// Windows line endings read the same as Unix ones.
const lf = (t) => t.replace(/\r\n?/g, '\n');

const list = (s) => (s ?? '').split(',').map((x) => x.trim()).filter(Boolean);

// The header block is the lines between the title and the first section; each is `Key: value`. An indented line
// continues the key above it, and a key given twice adds up, so a wrapped Names line never loses a name.
export function parseHeader(text) {
  const lines = lf(text).split('\n');
  const title = (lines[0] ?? '').replace(/^# Style:\s*/, '').trim();
  const field = { Made: '', Sources: '', Names: '' };
  let key = null;
  for (const l of lines.slice(1)) {
    if (l.startsWith('## ')) break;
    const m = l.match(/^(Made|Sources|Names):\s*(.*)$/);
    if (m) { key = m[1]; field[key] += `,${m[2]}`; }
    else if (key && /^\s+\S/.test(l)) field[key] += ` ${l.trim()}`;
    else key = null;
  }
  return { title, made: field.Made.replace(/^,/, '').trim(), sources: list(field.Sources), names: list(field.Names) };
}

function sections(text) {
  const out = [];
  for (const l of lf(text).split('\n')) {
    if (l.startsWith('## ')) out.push({ name: l.slice(3).trim(), lines: [] });
    else if (out.length) out.at(-1).lines.push(l);
  }
  return out;
}

const cells = (row) => row.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());

export function checkStyle(raw) {
  const text = lf(raw);
  const problems = [];
  if (!/^# Style: \S/.test(text)) problems.push('The first line must be "# Style: <title>".');
  const h = parseHeader(text);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(h.made)) problems.push('Made: needs the date, as YYYY-MM-DD.');
  if (!/^Sources:/m.test(text.split('\n## ')[0])) problems.push('The header needs a Sources: line (it may be empty).');
  if (!h.names.length) problems.push('Names: is empty: list every name to strip on promote (maker, product, model).');

  const found = sections(text);
  const names = found.map((s) => s.name);
  for (const s of SECTIONS) if (!names.includes(s)) problems.push(`The section "${s}" is missing.`);
  for (const n of names) if (!SECTIONS.includes(n)) problems.push(`"${n}" isn't one of the sections.`);
  const known = names.filter((n) => SECTIONS.includes(n));
  const order = SECTIONS.filter((s) => known.includes(s));
  if (known.join('|') !== order.join('|')) problems.push(`The sections are out of order: ${SECTIONS.join(', ')}.`);

  for (const s of found) {
    if (TABLES.includes(s.name)) {
      const rows = s.lines.filter((l) => l.trim().startsWith('|'));
      for (const row of rows.slice(2)) {
        const from = cells(row).at(-1).replace(/\([^)]*\)/g, '');
        const bad = list(from).filter((w) => !FROM.has(w));
        if (!list(from).length || bad.length) {
          problems.push(`In ${s.name}, "${cells(row)[0]}" says it came from "${from.trim() || '(nothing)'}": use maker, measured or read.`);
        }
      }
    }
    if (s.name === 'Layout, as patterns') {
      const body = s.lines.join('\n');
      if (COORDINATES.some((re) => re.test(body))) {
        problems.push('The layout has coordinates (u or v positions, or px): keep it as patterns, in words and ratios.');
      }
    }
  }
  return problems;
}

export const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export function newStyle(dir, slug, { title, date, yes = false }) {
  if (!SLUG.test(slug ?? '')) throw new Error(`"${slug}" isn't a slug: use lowercase words joined by single hyphens.`);
  if (!existsSync(dir)) {
    if (!yes) throw new Error(`Ask the user first: the library lives outside the project (${dir}).`);
    mkdirSync(dir, { recursive: true });
  }
  const path = join(dir, `${slug}.md`);
  if (existsSync(path)) throw new Error(`Already there, left as it is: ${path}`);
  writeFileSync(path, template({ title, date }), { flag: 'wx' });
  return path;
}

// The first sentence of the first paragraph in some lines, wrapped lines joined.
function firstSentence(lines) {
  const para = [];
  for (const l of lines) {
    if (!l.trim()) { if (para.length) break; continue; }
    para.push(l.trim());
  }
  const flat = para.join(' ');
  return (flat.match(/^(.*?[.!?])(\s|$)/) ?? [null, flat])[1];
}

const SHIPPED_ONLY = new Set(['README.md', 'photoreal-plate-method.md']);
const mdFiles = (d) => (existsSync(d) ? readdirSync(d).filter((f) => f.endsWith('.md')).sort() : []);

export function listStyles({ dir, ui }) {
  const mine = mdFiles(dir).map((f) => {
    const text = readFileSync(join(dir, f), 'utf8');
    const look = sections(text).find((s) => s.name === 'The whole look');
    return { slug: f.slice(0, -3), title: parseHeader(text).title, private: true, summary: firstSentence(look?.lines ?? []) };
  });
  const shipped = mdFiles(ui).filter((f) => !SHIPPED_ONLY.has(f)).map((f) => {
    const lines = readFileSync(join(ui, f), 'utf8').split('\n');
    return { slug: f.slice(0, -3), title: lines[0].replace(/^#\s*/, '').trim(), private: false,
             summary: firstSentence(lines.slice(1)) };
  });
  return [...mine, ...shipped];
}

// The copy that ships: a plain title, no header block (dates, sources, names), links reduced to their text.
export function cleanStyle(text, { title }) {
  const lines = lf(text).split('\n');
  const first = lines.findIndex((l) => l.startsWith('## '));
  const body = (first < 0 ? [] : lines.slice(first)).join('\n')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/^\s*\[[^\]]+\]:.*$/gm, '')
    .replace(/!\[[^\]]*\]\((?:[^()]|\([^)]*\))*\)/g, '')
    .replace(/\[([^\]]*)\]\((?:[^()]|\([^)]*\))*\)/g, '$1')
    .replace(/\[([^\]]*)\]\[[^\]]*\]/g, '$1')
    .replace(/<\/?[a-z][^>]*>/gi, '')
    .replace(/<?(?:https?:\/\/|www\.)[^\s>)]*>?/g, '')
    .replace(/[ \t]+$/gm, '')
    .replace(/\n{3,}/g, '\n\n');
  return `# ${title}\n\n${body.trimEnd()}\n`;
}

const flat = (s) => s.replace(/\s+/g, ' ');
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const REFS = '## Styles from references';
// What a link still looks like if cleaning missed it; promote refuses rather than ship one.
const LINKISH = /:\/\/|www\.|\]\(|\bhref\b|\b[\w-]+\.(?:com|org|net|io|co|de|uk|jp|fr|info|biz|app|dev|me|us)\b/i;

// The references section of the styles index: from its heading to the next `## `, so a later section never counts.
function refsSection(readme) {
  const at = readme.indexOf(`\n${REFS}\n`);
  if (at < 0) return { at: -1, end: -1, text: '' };
  const next = readme.indexOf('\n## ', at + REFS.length + 1);
  const end = next < 0 ? readme.length : next;
  return { at, end, text: readme.slice(at, end) };
}

// The docs in a ui folder: the photoreal styles, and the styles promoted from references (linked from their table).
export function uiDocs(ui) {
  const readme = existsSync(join(ui, 'README.md')) ? lf(readFileSync(join(ui, 'README.md'), 'utf8')) : '';
  const references = [...refsSection(readme).text.matchAll(/\]\(([\w-]+\.md)\)/g)].map((m) => m[1]).sort();
  const photoreal = mdFiles(ui).filter((f) => !SHIPPED_ONLY.has(f) && !references.includes(f));
  return { photoreal, references };
}

export function promoteStyle(text, { slug, title, ui, patterns }) {
  const problems = [...checkStyle(text)];
  if (!SLUG.test(slug ?? '')) problems.push(`"${slug}" isn't a slug: use lowercase words joined by single hyphens.`);
  const path = join(ui, `${slug}.md`);
  if (existsSync(path)) problems.push(`The name ${slug} is taken in ${ui}.`);
  if (/[\n|[\]]/.test(title ?? '')) problems.push('The title must be one line, without |, [ or ].');
  const copy = cleanStyle(text, { title });
  // The slug becomes the file name and the index link, so names and links are looked for there too.
  const shipped = `${flat(copy)} ${slug ?? ''}`.normalize('NFC');
  for (const name of parseHeader(text).names) {
    const re = new RegExp(`(?<![\\p{L}\\p{N}])${escape(flat(name).normalize('NFC'))}(?:'?s|es)?(?![\\p{L}\\p{N}])`, 'iu');
    if (re.test(shipped)) problems.push(`"${name}" is still in the copy or its name: take it out first.`);
  }
  for (const h of scanText(`${copy}\n${slug ?? ''}`, `${slug}.md`, patterns ?? [])) {
    problems.push(`Line ${h.line} has a banned name (${h.label}): "${h.match}".`);
  }
  if (LINKISH.test(shipped)) problems.push('A link is still in the copy or its title: take it out first.');
  if (/\u2014/.test(copy)) problems.push('The copy has an em dash: use a colon, comma or parentheses.');
  if (problems.length) throw new Error(`Not promoted, nothing written:\n- ${problems.join('\n- ')}`);

  const readmePath = join(ui, 'README.md');
  let readme = existsSync(readmePath) ? lf(readFileSync(readmePath, 'utf8')) : '';
  if (refsSection(readme).at < 0) {
    readme = `${readme.trimEnd()}\n\n${REFS}\n\n| Style | What it is |\n|---|---|\n`;
  }
  const look = sections(copy).find((s) => s.name === 'The whole look');
  const summary = firstSentence(look?.lines ?? []).replace(/\|/g, '\\|');
  const row = `| [${title}](${slug}.md) | ${summary} |`;
  // The row goes right after the table's last line, before anything that follows the table.
  const refs = refsSection(readme);
  const lines = refs.text.split('\n');
  const last = lines.findLastIndex((l) => l.trim().startsWith('|'));
  lines.splice(last + 1, 0, row);
  readme = readme.slice(0, refs.at) + lines.join('\n') + readme.slice(refs.end);
  if (!readme.endsWith('\n')) readme += '\n';
  writeFileSync(path, copy, { flag: 'wx' });
  try {
    writeFileSync(readmePath, readme);
  } catch (e) {
    unlinkSync(path); // the copy and its index row go together, or neither does
    throw e;
  }
  return path;
}
