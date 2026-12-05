// The reference hunt's contact sheet: the candidates are checked, rendered as one page of pictures shown from their
// sources, and each round is written once and logged.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkCandidates, renderContactSheet } from '../lib/contact-sheet.mjs';

const cli = fileURLToPath(new URL('../bin/contact-sheet.mjs', import.meta.url));

function candidate(i, direction) {
  return { direction, title: `Unit ${i}`, image: `https://img.example.com/${i}.jpg`,
           source: `https://shop.example.com/unit-${i}`, shows: 'a brushed front panel with cream knobs',
           matches: ['warm', 'brushed metal'] };
}
function round(n = 10, directions = ['Brushed metal', 'Painted steel', 'Wood cheeks']) {
  return { round: 2, description: 'a warm vintage console with brushed metal',
           searches: ['warm vintage console', 'brushed aluminum rack unit'],
           candidates: Array.from({ length: n }, (_, i) => candidate(i + 1, directions[i % directions.length])) };
}

test('a round of 8 to 12 candidates in 2 or 3 directions has no problems', () => {
  assert.deepEqual(checkCandidates(round(8, ['A', 'B'])), []);
  assert.deepEqual(checkCandidates(round(12)), []);
});

test('7 or 13 candidates, or a single direction, are problems', () => {
  assert.ok(checkCandidates(round(7)).length > 0, '7');
  assert.ok(checkCandidates(round(13)).length > 0, '13');
  assert.ok(checkCandidates(round(10, ['Only one'])).length > 0, 'one direction');
  assert.ok(checkCandidates(round(10, ['A', 'B', 'C', 'D'])).length > 0, 'four directions');
});

test('a candidate shown over http://, or matching none of the user\'s words, is a problem', () => {
  const plain = round(); plain.candidates[3].image = 'http://img.example.com/4.jpg';
  assert.match(checkCandidates(plain).join('\n'), /https/);
  const link = round(); link.candidates[4].source = 'http://shop.example.com/x';
  assert.ok(checkCandidates(link).length > 0);
  const none = round(); none.candidates[5].matches = [];
  assert.match(checkCandidates(none).join('\n'), /match/);
  const gone = round(); delete gone.candidates[6].matches;
  assert.ok(checkCandidates(gone).length > 0);
});

test('the page groups by direction, escapes every text, and shows pictures only from their sources', () => {
  const data = round();
  data.candidates[0].title = '<script>alert(1)</script>';
  data.candidates[1].shows = 'a "quoted" & <b>bold</b> panel';
  const page = renderContactSheet(data);
  assert.ok(!page.includes('<script>alert(1)</script>'));
  assert.ok(page.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
  assert.ok(!page.includes('<b>bold</b>'));
  const srcs = [...page.matchAll(/\ssrc="([^"]*)"/g)].map((m) => m[1]);
  assert.equal(srcs.length, 10);
  for (const s of srcs) assert.match(s, /^https:\/\//);
  assert.equal((page.match(/referrerpolicy="no-referrer"/g) ?? []).length, 10);
  assert.equal((page.match(/loading="lazy"/g) ?? []).length, 10);
  for (const d of ['Brushed metal', 'Painted steel', 'Wood cheeks']) assert.ok(page.includes(d), d);
  assert.ok(page.indexOf('Brushed metal') < page.indexOf('Painted steel'));
  assert.match(page, /which are right/i);
  assert.match(page, /close/i);
  assert.match(page, /which are wrong/i);
  assert.ok(page.includes('brushed metal'), 'the matched words are shown');
  assert.ok(page.includes('https://shop.example.com/unit-3'), 'the source link is shown');
  assert.doesNotMatch(page, /<script|—|·/);
});

test('the command writes round-N.html and the hunt log, saves no image, and never overwrites a round', () => {
  const dir = join(mkdtempSync(join(tmpdir(), 'hunt-')), 'with space', 'MyVerb');
  mkdirSync(dir, { recursive: true });
  const json = join(dir, 'candidates.json');
  writeFileSync(json, JSON.stringify(round()));
  const first = spawnSync(process.execPath, [cli, json, dir], { encoding: 'utf8' });
  assert.equal(first.status, 0, first.stderr + first.stdout);
  const refs = join(dir, 'docs/90-reference/references');
  const out = join(refs, 'round-2.html');
  assert.ok(first.stdout.includes(out));
  assert.ok(existsSync(out));
  assert.deepEqual(readdirSync(refs).sort(), ['HUNT-LOG.md', 'round-2.html']);
  const log = readFileSync(join(refs, 'HUNT-LOG.md'), 'utf8');
  assert.match(log, /Round 2/);
  assert.match(log, /\d{4}-\d{2}-\d{2}/);
  assert.ok(log.includes('brushed aluminum rack unit'));

  const before = readFileSync(out, 'utf8');
  writeFileSync(json, JSON.stringify({ ...round(), description: 'something else' }));
  const second = spawnSync(process.execPath, [cli, json, dir], { encoding: 'utf8' });
  assert.equal(second.status, 1);
  assert.match(second.stdout + second.stderr, /round 2/i);
  assert.equal(readFileSync(out, 'utf8'), before);
  assert.equal((readFileSync(join(refs, 'HUNT-LOG.md'), 'utf8').match(/Round 2/g) ?? []).length, 1);
});

test('the command prints the problems and writes nothing when the candidates are wrong', () => {
  const dir = join(mkdtempSync(join(tmpdir(), 'hunt-')), 'with space');
  mkdirSync(dir, { recursive: true });
  const json = join(dir, 'candidates.json');
  writeFileSync(json, JSON.stringify(round(7)));
  const r = spawnSync(process.execPath, [cli, json, dir], { encoding: 'utf8' });
  assert.equal(r.status, 1);
  assert.match(r.stdout + r.stderr, /8 to 12/);
  assert.ok(!existsSync(join(dir, 'docs')));
});
