#!/usr/bin/env node
// SPDX-License-Identifier: MIT
// Copyright (c) 2026 conz
// Does it look made by AI? Finds the tells a script can see in UI code and strings: em dashes, arrow and middle-dot
// stat lines, all-caps stat lines, dice, native dropdowns, neon glows, purple gradients, red dots marking a choice and
// filler slogans. The tells only eyes can catch are in ai-tells-checklist.md.
//
//   node ai-tells.mjs <folder or files...> [--extra <tells.json>]
//
// tells.json, the looks the user has turned down since: [{"label": "gold trim", "pattern": "gold-trim"}] (a regular
// expression, case ignored). One line per hit: path:line tell "match". Exit 1 on any hit, 2 on bad arguments.
import { readFileSync, readdirSync, statSync, realpathSync } from 'node:fs';
import { join, extname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const LINE_TELLS = [
  ['em dash', /\u2014/],
  ['arrow stat line', /\d[\d.,]*\s*[A-Za-z%]{0,4}\s*(?:->|\u2192)\s*\d[\d.,]*\s*[A-Za-z%]{0,4}/],
  ['middle dots', /\S\s*\u00b7\s*\S/],
  ['dice', /\u{1F3B2}|[\u2680-\u2685]|\bdice\b/iu],
  ['native select', /<select\b|createElement\(\s*['"]select['"]\s*\)/i],
  ['filler slogan', /\b(?:unlock your|elevate your|next-level|seamless(?:ly)?)\b/i],
];

const NAMED = { red: '#ff0000', crimson: '#dc143c', purple: '#800080', violet: '#ee82ee', indigo: '#4b0082',
  magenta: '#ff00ff', fuchsia: '#ff00ff', lime: '#00ff00', cyan: '#00ffff', aqua: '#00ffff', hotpink: '#ff69b4',
  deeppink: '#ff1493', rebeccapurple: '#663399', blueviolet: '#8a2be2', darkviolet: '#9400d3',
  mediumpurple: '#9370db' };
const COLOR = new RegExp(`#[0-9a-f]{3,8}\\b|rgba?\\([^)]*\\)|hsla?\\([^)]*\\)|\\b(?:${Object.keys(NAMED).join('|')})\\b`, 'gi');

// A CSS color as {h: degrees, s, l} (HSL, 0 to 1), or null if it isn't one this can read.
function hsl(text) {
  let c = text.toLowerCase();
  if (NAMED[c]) c = NAMED[c];
  let r, g, b;
  if (c.startsWith('#')) {
    const hex = c.slice(1);
    const full = hex.length <= 4 ? [...hex].map((d) => d + d).join('') : hex;
    [r, g, b] = [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) / 255);
  } else if (c.startsWith('rgb')) {
    [r, g, b] = c.slice(c.indexOf('(') + 1, -1).split(/[\s,/]+/).filter(Boolean).slice(0, 3)
      .map((v) => (v.endsWith('%') ? parseFloat(v) / 100 : parseFloat(v) / 255));
  } else if (c.startsWith('hsl')) {
    const [h, s, l] = c.slice(c.indexOf('(') + 1, -1).split(/[\s,/]+/).filter(Boolean).map(parseFloat);
    return { h: ((h % 360) + 360) % 360, s: s / 100, l: l / 100 };
  } else return null;
  if (![r, g, b].every(Number.isFinite)) return null;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, d = max - min;
  if (d === 0) return { h: 0, s: 0, l };
  const s = d / (1 - Math.abs(2 * l - 1));
  const h = max === r ? 60 * (((g - b) / d) % 6) : max === g ? 60 * ((b - r) / d + 2) : 60 * ((r - g) / d + 4);
  return { h: (h + 360) % 360, s, l };
}
const colors = (text) => [...text.matchAll(COLOR)].map((m) => hsl(m[0])).filter(Boolean);
const saturated = (c) => c.s >= 0.6 && c.l >= 0.25 && c.l <= 0.85;
const purple = (c) => c.h >= 260 && c.h <= 300 && c.s >= 0.3 && c.l >= 0.15 && c.l <= 0.9;
const red = (c) => (c.h <= 15 || c.h >= 345) && c.s >= 0.5 && c.l >= 0.25 && c.l <= 0.75;

// Splits on commas outside parentheses: the shadows in a list, the stops in a gradient.
function split(list) {
  const parts = [];
  let depth = 0, start = 0;
  for (let i = 0; i < list.length; i++) {
    if (list[i] === '(') depth++;
    else if (list[i] === ')') depth--;
    else if (list[i] === ',' && depth === 0) { parts.push(list.slice(start, i)); start = i + 1; }
  }
  return [...parts, list.slice(start)];
}

function cssTells(text) {
  const hits = [];
  for (const m of text.matchAll(/(?:box|text)-shadow\s*:\s*([^;{}]+)/gi)) {
    const neon = split(m[1]).some((shadow) => {
      const lengths = shadow.replace(COLOR, ' ').split(/\s+/).filter((t) => /^-?(?:\d*\.)?\d+(?:px)?$/.test(t));
      return parseFloat(lengths[2] ?? '0') >= 8 && colors(shadow).some(saturated);
    });
    if (neon) hits.push({ index: m.index, tell: 'neon glow', match: m[0].trim() });
  }
  for (const m of text.matchAll(/linear-gradient\((?:[^()]|\([^()]*\))*\)/gi)) {
    if (colors(m[0]).some(purple)) hits.push({ index: m.index, tell: 'purple gradient', match: m[0] });
  }
  for (const m of text.matchAll(/\{([^{}]*)\}/g)) {
    const background = /background(?:-color)?\s*:\s*([^;]+)/i.exec(m[1]);
    if (/border-radius\s*:\s*50%/i.test(m[1]) && background && colors(background[1]).some(red)) {
      hits.push({ index: m.index + 1 + background.index, tell: 'red dot choice', match: background[0].trim() });
    }
  }
  return hits.map(({ index, ...hit }) => ({ line: text.slice(0, index).split('\n').length, ...hit }));
}

export function scanTells(files, { extra = [] } = {}) {
  const found = [];
  for (const { path, text } of files) {
    const hits = [];
    text.split('\n').forEach((line, i) => {
      for (const [tell, re] of [...LINE_TELLS, ...extra.map((x) => [x.label, x.re])]) {
        const m = re.exec(line);
        if (m) hits.push({ line: i + 1, tell, match: m[0] });
      }
      const words = line.replace(/<[^>]*>/g, ' ').trim();
      if (!/[a-z]/.test(words) && /\d/.test(words) && /\b[A-Z]{2,}\b.*\b[A-Z]{2,}\b/.test(words)) {
        hits.push({ line: i + 1, tell: 'all-caps stat line', match: words });
      }
    });
    hits.push(...cssTells(text));
    found.push(...hits.sort((a, b) => a.line - b.line).map((h) => ({ path, ...h })));
  }
  return found;
}

const SCANNED = new Set(['.html', '.css', '.js', '.mjs', '.ts', '.tsx', '.json', '.strings', '.md']);

function walk(path, out) {
  const st = statSync(path, { throwIfNoEntry: false });
  if (!st) throw new Error(`no such file or folder: ${path}`);
  if (st.isFile()) out.push(path);
  else for (const name of readdirSync(path)) {
    if (name.startsWith('.') || name === 'node_modules' || name === 'vendor') continue;
    const p = join(path, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (SCANNED.has(extname(name).toLowerCase())) out.push(p);
  }
  return out;
}

function main(argv) {
  const usage = 'usage: node ai-tells.mjs <folder or files...> [--extra <tells.json>]';
  const paths = [];
  let extra = [];
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--extra') {
      const file = argv[++i];
      if (!file) throw new Error(usage);
      let list;
      try {
        list = JSON.parse(readFileSync(file, 'utf8'));
      } catch (e) {
        throw new Error(e.code === 'ENOENT' ? `no such file: ${file}` : `${file} isn't JSON: ${e.message}`);
      }
      if (!Array.isArray(list)) throw new Error(`${file} is a list: [{"label", "pattern"}]`);
      extra = list.map((x) => ({ label: x.label, re: new RegExp(x.pattern, 'i') }));
    } else paths.push(argv[i]);
  }
  if (!paths.length) throw new Error(usage);
  const files = paths.flatMap((p) => walk(p, [])).map((p) => ({ path: relative(process.cwd(), p) || p,
                                                                   text: readFileSync(p, 'utf8') }));
  const hits = scanTells(files, { extra });
  for (const h of hits) console.log(`${h.path}:${h.line} ${h.tell} ${JSON.stringify(h.match)}`);
  if (!hits.length) console.log(`pass: no tells in ${files.length} files`);
  return hits.length ? 1 : 0;
}

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  try {
    process.exitCode = main(process.argv.slice(2));
  } catch (e) {
    console.error(`ai-tells.mjs: ${e.message}`);
    process.exitCode = 2;
  }
}
