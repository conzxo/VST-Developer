#!/usr/bin/env node
// SPDX-License-Identifier: MIT
// Copyright (c) 2026 conz
// The tuning check: every value in src/Tuning.h says where it came from (by ear, measured, maker or published) and
// what it waits on, and the engine's .cpp files hold no floating-point number but 0, 0.5, 1 and 2 (the rest belong in
// Tuning.h).
//   node check-tuning.mjs [engine folder]
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ALLOWED = new Set([0, 0.5, 1, 2]);
const SOURCE = /\/\/.*\b(by ear|measured|maker|published)\b.*\bwaits on\b/;
const FLOAT = /(?<![\w.])(?:\d+\.\d*|\.\d+|\d+(?=[eE]))(?:[eE][+-]?\d+)?[fFlL]?(?![\w.])/g;

// Comments and strings become spaces, so line numbers and columns stay where they were.
function blankCode(text) {
  return text.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/g,
    (m) => m.replace(/[^\n]/g, ' '));
}

export function checkTuning(dir) {
  const problems = [];
  const src = join(dir, 'src');
  const tuningPath = join(src, 'Tuning.h');
  if (!existsSync(tuningPath)) return [`${tuningPath}: there's no Tuning.h.`];
  readFileSync(tuningPath, 'utf8').split('\n').forEach((line, i) => {
    const m = line.match(/constexpr\s+[\w:]+\s+(\w+)\s*=/);
    if (m && !SOURCE.test(line)) {
      problems.push(`Tuning.h:${i + 1}: ${m[1]} has no source `
        + '(say by ear, measured, maker or published, and what it waits on).');
    }
  });
  for (const f of readdirSync(src).filter((n) => n.endsWith('.cpp')).sort()) {
    blankCode(readFileSync(join(src, f), 'utf8')).split('\n').forEach((line, i) => {
      for (const m of line.matchAll(FLOAT)) {
        if (!ALLOWED.has(Number(m[0].replace(/[fFlL]$/, '')))) {
          problems.push(`${f}:${i + 1}: ${m[0]} is a number in the engine: name it in Tuning.h with its source.`);
        }
      }
    });
  }
  return problems;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dir = resolve(process.argv[2] ?? fileURLToPath(new URL('.', import.meta.url)));
  const problems = checkTuning(dir);
  if (problems.length) {
    console.log(problems.join('\n'));
    process.exit(1);
  }
  console.log('Tuning checks pass.');
}
