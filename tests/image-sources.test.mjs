// Where pictures of a real product come from, in order: the maker's official product images first, then the next best
// quality only for the angles still missing (owner, 2026-12-05).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const ref = (name) => fileURLToPath(new URL(`../skills/look/reference/${name}`, import.meta.url));
const read = (name) => readFileSync(ref(name), 'utf8');

test('the image sources page ships with the look skill', () => {
  assert.ok(existsSync(ref('image-sources.md')), 'skills/look/reference/image-sources.md is missing');
});

test('official product images come first, the next best only for the angles still missing', () => {
  const page = read('image-sources.md');
  const official = page.search(/official product images/i);
  const nextBest = page.search(/next best/i);
  assert.ok(official >= 0, 'names the maker\'s official product images');
  assert.ok(nextBest > official, 'the next best quality comes after the official images');
  assert.match(page, /angles? (still )?missing|missing angles?/i, 'falls back only for missing angles');
});

test('the page names every angle a study needs', () => {
  const page = read('image-sources.md').toLowerCase();
  for (const angle of ['top', 'angled', 'side', 'back', 'close-up', 'known size']) {
    assert.ok(page.includes(angle), `names the ${angle} view`);
  }
});

test('the page keeps the download rule and quotes the owner', () => {
  const page = read('image-sources.md');
  assert.match(page, /nothing is saved|saved to disk/i, 'pictures are viewed from their sources');
  const prose = page.replace(/\s+/g, ' ');
  assert.match(prose, /always look for the official product images first/i, 'quotes the owner');
});

test('the reference hunt sends both its searches and its "looks wrong" step to the page', () => {
  const hunt = read('reference-hunt.md');
  const links = hunt.match(/image-sources\.md/g) ?? [];
  assert.ok(links.length >= 2, `reference-hunt.md links image-sources.md ${links.length} time(s), wants 2`);
});

test('the study and the skill send a given reference to the page too', () => {
  assert.match(read('study-a-reference.md').match(/\n1\. [\s\S]*?(?=\n2\. )/)[0], /image-sources\.md/);
  const skill = readFileSync(fileURLToPath(new URL('../skills/look/SKILL.md', import.meta.url)), 'utf8');
  assert.match(skill.match(/\*\*The user gave a reference\*\*[\s\S]*?(?=\n- \*\*)/)[0], /reference\/image-sources\.md/);
});
