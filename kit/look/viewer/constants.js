// SPDX-License-Identifier: MIT
// Copyright (c) 2026 conz
//
// Reads ViewConstants.h, the one file of the look's numbers, so the page and the plugin can't disagree. Works in the
// browser and in Node. A line that starts `inline constexpr` but can't be read is an error, never skipped.

const NUM = /^-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?f?$/i;
const num = (s, line) => {
  const t = s.trim();
  if (!NUM.test(t)) throw new Error(`ViewConstants.h line ${line}: "${t}" is not a number`);
  return Number(t.replace(/f$/i, ''));
};

export function parseConstants(text) {
  const out = {};
  text.split(/\r?\n/).forEach((raw, i) => {
    const line = i + 1;
    const code = raw.replace(/\/\/.*$/, '').trim();
    if (!code.startsWith('inline constexpr')) return;
    const m = code.match(/^inline constexpr\s+(?:int|float|double)\s+(.*);$/);
    // Split "a = 1, b = 2" and "c[3] = {1, 2, 3}" into declarations, keeping braces whole.
    const decls = m && m[1].match(/\w+(?:\[\d+\])?\s*=\s*(?:\{[^}]*\}|[^,]+)/g);
    if (!decls) throw new Error(`ViewConstants.h line ${line}: can't read "${code}"`);
    for (const d of decls) {
      const [, name, value] = d.match(/^(\w+)(?:\[\d+\])?\s*=\s*(.+)$/);
      const v = value.trim();
      out[name] = v.startsWith('{') ? v.slice(1, -1).split(',').map((s) => num(s, line)) : num(v, line);
    }
  });
  return out;
}

// In the page: fetch the header that sits beside the viewer (look/ViewConstants.h) and read it.
export async function loadConstants(url = '../ViewConstants.h') {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Couldn't read ${url}: ${res.status}`);
  return parseConstants(await res.text());
}
