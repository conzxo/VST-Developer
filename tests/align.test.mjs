// SPDX-License-Identifier: MIT
// Copyright (c) 2026 conz
// The alignment check: same-kind sizes, labels centered on their controls, one label gap per kind, rows, columns.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkAlignment } from '../kit/look/checks/align.mjs';

const CLI = fileURLToPath(new URL('../kit/look/checks/align.mjs', import.meta.url));

// Three knobs in a row, each with its name under it; label_2 sits 2 px right of its knob's center.
const layout = (dx = 2) => ({
  elements: [
    { id: 'knob_1', kind: 'knob', x: 100, y: 100, w: 60, h: 60, label: 'label_1' },
    { id: 'knob_2', kind: 'knob', x: 200, y: 100, w: 60, h: 60, label: 'label_2' },
    { id: 'knob_3', kind: 'knob', x: 300, y: 100, w: 60, h: 60, label: 'label_3' },
    { id: 'label_1', kind: 'label', x: 110, y: 170, w: 40, h: 12 },
    { id: 'label_2', kind: 'label', x: 210 + dx, y: 170, w: 40, h: 12 },
    { id: 'label_3', kind: 'label', x: 310, y: 170, w: 40, h: 12 },
  ],
  rows: [['knob_1', 'knob_2', 'knob_3'], ['label_1', 'label_2', 'label_3']],
});

test('one label 2 px off at scale 1 gives exactly that problem', () => {
  assert.deepEqual(checkAlignment(layout(2)), [{ id: 'label_2', rule: 'label centered on its control', off: 2 }]);
});

test('a higher threshold passes it, and a clean layout has no problems', () => {
  assert.deepEqual(checkAlignment(layout(2), { thresholdPx: 3 }), []);
  assert.deepEqual(checkAlignment(layout(0)), []);
});

test('the threshold scales: at scale 2 a 1.5 px offset passes, at scale 1 it fails', () => {
  assert.deepEqual(checkAlignment(layout(1.5), { scale: 2 }), []);
  assert.equal(checkAlignment(layout(1.5), { scale: 1 }).length, 1);
});

test('a control of a different size than its kind is found, and nothing else', () => {
  const l = layout(0);
  l.elements[2] = { ...l.elements[2], w: 64, h: 64, x: 298, y: 98 };
  const found = checkAlignment(l);
  assert.ok(found.every((p) => p.id === 'knob_3'), found);
  assert.ok(found.some((p) => p.rule === 'same size as its kind' && p.off === 4), found);
});

test('one label farther from its control than the others of its kind is found', () => {
  const l = layout(0);
  l.elements[5] = { ...l.elements[5], y: 173 };
  const found = checkAlignment(l);
  assert.ok(found.some((p) => p.id === 'knob_3' && p.rule === 'label gap like its kind' && p.off === 3), found);
});

test('a row whose centers drift and a column that leans are found', () => {
  const l = layout(0);
  l.elements[1] = { ...l.elements[1], y: 103, label: undefined };
  l.columns = [['knob_1', 'label_1']];
  l.elements[0] = { ...l.elements[0], x: 102, label: undefined };
  const found = checkAlignment(l);
  assert.ok(found.some((p) => p.id === 'knob_2' && p.rule === 'row centers share y' && p.off === 3), found);
  assert.ok(found.some((p) => p.id === 'label_1' && p.rule === 'column centers share x' && p.off === 2), found);
});

test('the command line runs at each scale, exits 1 on a problem and 0 on none', () => {
  const dir = join(mkdtempSync(join(tmpdir(), 'align-')), 'with space');
  mkdirSync(dir);
  writeFileSync(join(dir, 'off.json'), JSON.stringify(layout(1.5)));
  writeFileSync(join(dir, 'ok.json'), JSON.stringify(layout(0)));
  const off = spawnSync(process.execPath, [CLI, join(dir, 'off.json'), '--scale', '1,2'], { encoding: 'utf8' });
  assert.equal(off.status, 1, off.stderr);
  assert.match(off.stdout, /^fail scale 1: label_2 label centered on its control 1\.5 px \(max 1\)$/m);
  assert.match(off.stdout, /^pass scale 2: nothing out of line/m);
  const ok = spawnSync(process.execPath, [CLI, join(dir, 'ok.json')], { encoding: 'utf8' });
  assert.equal(ok.status, 0, ok.stdout + ok.stderr);
  const bad = spawnSync(process.execPath, [CLI, join(dir, 'nope.json')], { encoding: 'utf8' });
  assert.equal(bad.status, 2);
  assert.doesNotMatch(bad.stderr, /at .*\.mjs:\d+/);
});

test('a section heading is as wide as the group it heads, so only its height is held to its kind', () => {
  const layout = { elements: [
    { id: 'h_a', kind: 'heading', x: 10, y: 10, w: 268, h: 17 },
    { id: 'h_b', kind: 'heading', x: 300, y: 10, w: 172, h: 17 },
  ] };
  assert.deepEqual(checkAlignment(layout, { thresholdPx: 1 }), []);
  layout.elements[1].h = 20;
  assert.deepEqual(checkAlignment(layout, { thresholdPx: 1 }).map((p) => p.rule), ['same size as its kind']);
});
