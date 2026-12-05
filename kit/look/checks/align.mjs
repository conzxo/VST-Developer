#!/usr/bin/env node
// SPDX-License-Identifier: MIT
// Copyright (c) 2026 conz
// Is everything in line? Checks a layout's boxes against their anchors: controls of a kind are one size, a label is
// centered on its control, a kind's labels sit one distance from their controls, a row's centers share y and a
// column's share x. Every element is checked, so one problem found is already the sweep of everything like it.
//
//   node align.mjs <layout.json> [--threshold 1] [--scale 1,2]
//
// layout.json: {"elements": [{"id", "kind", "x", "y", "w", "h", "label"?: <the label element's id>}], "rows"?: [[id]],
// "columns"?: [[id]]}, in pixels at scale 1 (x, y the top-left corner). At --scale 2 the layout is read as measured
// from a 2x picture, so the threshold doubles with it. One line per problem; exit 1 on any, 2 on bad arguments.
import { readFileSync, realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const cx = (e) => e.x + e.w / 2;
const cy = (e) => e.y + e.h / 2;
const round = (v) => Math.round(v * 100) / 100;

// The value the most others agree with, within the threshold; the first such value on a tie. Unlike a mean or a
// median, one stray element can't pull the reference toward itself, so only the stray one is reported.
function consensus(values, limit) {
  let best = values[0], agree = -1;
  for (const v of values) {
    const n = values.filter((w) => Math.abs(w - v) <= limit).length;
    if (n > agree) [best, agree] = [v, n];
  }
  return best;
}

export function checkAlignment(layout, { thresholdPx = 1, scale = 1 } = {}) {
  const limit = thresholdPx * scale;
  const els = layout.elements ?? [];
  const byId = new Map(els.map((e) => [e.id, e]));
  const get = (id) => {
    const e = byId.get(id);
    if (!e) throw new Error(`the layout names "${id}", which isn't one of its elements`);
    return e;
  };
  const problems = [];
  const report = (id, rule, off) => { if (round(off) > limit) problems.push({ id, rule, off: round(off) }); };
  const sweep = (group, value, rule) => {
    const ref = consensus(group.map(value), limit);
    for (const e of group) report(e.id, rule, Math.abs(value(e) - ref));
  };

  const kinds = Map.groupBy ? Map.groupBy(els, (e) => e.kind) : els.reduce((m, e) => m.set(e.kind, [...(m.get(e.kind) ?? []), e]), new Map());
  for (const [kind, group] of kinds) {
    // a label's width follows its words and a heading's the group it heads, so only their height is held to their kind's
    const refW = consensus(group.map((e) => e.w), limit), refH = consensus(group.map((e) => e.h), limit);
    for (const e of group) {
      report(e.id, 'same size as its kind', Math.max(['label', 'heading'].includes(kind) ? 0 : Math.abs(e.w - refW), Math.abs(e.h - refH)));
    }
  }
  const labeled = els.filter((e) => e.label);
  for (const e of labeled) report(e.label, 'label centered on its control', Math.abs(cx(get(e.label)) - cx(e)));
  const gap = (e) => {
    const l = get(e.label);
    return cy(l) > cy(e) ? l.y - (e.y + e.h) : e.y - (l.y + l.h);
  };
  for (const kind of new Set(labeled.map((e) => e.kind))) {
    sweep(labeled.filter((e) => e.kind === kind), gap, 'label gap like its kind');
  }
  for (const row of layout.rows ?? []) sweep(row.map(get), cy, 'row centers share y');
  for (const column of layout.columns ?? []) sweep(column.map(get), cx, 'column centers share x');
  return problems;
}

function main(argv) {
  const usage = 'usage: node align.mjs <layout.json> [--threshold 1] [--scale 1,2]';
  let file, thresholdPx = 1, scales = [1];
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--threshold') thresholdPx = Number(argv[++i]);
    else if (argv[i] === '--scale') scales = String(argv[++i]).split(',').map(Number);
    else if (!file) file = argv[i];
    else throw new Error(usage);
  }
  if (!file || !(thresholdPx >= 0) || !scales.every((s) => s > 0)) throw new Error(usage);
  let layout;
  try {
    layout = JSON.parse(readFileSync(file, 'utf8'));
  } catch (e) {
    throw new Error(e.code === 'ENOENT' ? `no such file: ${file}` : `${file} isn't JSON: ${e.message}`);
  }
  let failed = false;
  for (const scale of scales) {
    const found = checkAlignment(layout, { thresholdPx, scale });
    for (const p of found) console.log(`fail scale ${scale}: ${p.id} ${p.rule} ${p.off} px (max ${thresholdPx * scale})`);
    if (!found.length) console.log(`pass scale ${scale}: nothing out of line (max ${thresholdPx * scale} px)`);
    failed ||= found.length > 0;
  }
  return failed ? 1 : 0;
}

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  try {
    process.exitCode = main(process.argv.slice(2));
  } catch (e) {
    console.error(`align.mjs: ${e.message}`);
    process.exitCode = 2;
  }
}
