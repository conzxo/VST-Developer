// The written UI styles: a library of photoreal instrument UIs turned into words and numbers, with no image shipped.
// The last tests run only where the library itself is on the machine (next to this project, or VST_UI_LIBRARY).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { uiDocs, SECTIONS as REFERENCE_SECTIONS } from '../lib/styles.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const dir = join(root, 'skills/look/reference/ui');
const read = (f) => readFileSync(join(dir, f), 'utf8');
const SECTIONS = ['## The whole look', '## Materials and color', '## Light and camera', '## Layout', '## The assets',
                  '## Building it'];
const MIN_WORDS = 1500;

// The photoreal styles; styles promoted from references are listed in their own table and checked apart.
const styleDocs = () => uiDocs(dir).photoreal;
const words = (t) => t.split(/\s+/).filter(Boolean).length;

test('the folder holds Markdown only: no picture, font or data file ships', () => {
  assert.ok(existsSync(dir), 'skills/look/reference/ui is missing');
  for (const f of readdirSync(dir)) {
    assert.ok(statSync(join(dir, f)).isFile(), `${f}: no subfolders`);
    assert.equal(extname(f), '.md', `${f} is not Markdown`);
  }
});

test('the index lists every style doc, and every doc it lists exists', () => {
  const index = read('README.md');
  const linked = [...index.matchAll(/\]\(([\w-]+\.md)\)/g)].map((m) => m[1]);
  for (const f of linked) assert.ok(existsSync(join(dir, f)), `the index links ${f}, which is missing`);
  for (const f of styleDocs()) assert.ok(linked.includes(f), `the index leaves out ${f}`);
  assert.ok(linked.includes('photoreal-plate-method.md'), 'the index links the method');
  assert.equal(styleDocs().length, 12);
});

test('a style promoted from references has the reference sections, in order, and no em dash', () => {
  for (const f of uiDocs(dir).references) {
    const t = read(f);
    assert.deepEqual(t.split('\n').filter((l) => l.startsWith('## ')).map((l) => l.slice(3)), REFERENCE_SECTIONS, f);
    assert.ok(!/—/.test(t), `${f}: an em dash`);
  }
});

test('every style doc has the six sections, in order, and real depth', () => {
  for (const f of styleDocs()) {
    const t = read(f);
    let at = -1;
    for (const s of SECTIONS) {
      const i = t.indexOf(`\n${s}\n`);
      assert.ok(i > at, `${f}: "${s}" missing or out of order`);
      at = i;
    }
    assert.ok(words(t) >= MIN_WORDS, `${f}: ${words(t)} words, under ${MIN_WORDS}`);
    assert.ok(!/—/.test(t), `${f}: an em dash`);
    assert.ok((t.match(/#[0-9A-F]{6}\b/g) ?? []).length >= 12, `${f}: fewer than 12 measured colors`);
  }
});

test('the method names the frame counts and the parts of the build', () => {
  const t = read('photoreal-plate-method.md');
  for (const n of ['64', '96', '2', '33', '21']) assert.match(t, new RegExp(`\\b${n} frames\\b`), `${n} frames`);
  for (const w of ['plate', 'filmstrip', 'layout', 'glass', 'keypair', 'hero', 'card']) assert.match(t, new RegExp(w, 'i'));
  assert.ok(words(t) >= MIN_WORDS, `${words(t)} words`);
});

test('the look skill points at the index', () => {
  const skill = readFileSync(join(root, 'skills/look/SKILL.md'), 'utf8');
  assert.match(skill, /reference\/ui\/README\.md/);
});

const lib = process.env.VST_UI_LIBRARY ?? join(root, '..', 'UI', 'Synth-Hardware-UI');
const instruments = join(lib, 'assets', 'instruments');
const haveLib = existsSync(instruments);
const skip = !haveLib && 'the UI library is not on this machine';

// An asset's role is its file name without the instrument's prefix or extension. A doc names it as is, or as a
// family with every number written N (keys, key pairs, hero shots, numbered knobs).
function roles(folder) {
  const name = folder;
  return readdirSync(join(instruments, folder)).filter((f) => !f.startsWith('.')).map((f) => {
    const stem = f.replace(/\.[^.]+$/, '');
    return stem.startsWith(`${name}_`) ? stem.slice(name.length + 1) : stem;
  });
}
const named = (doc, role) => doc.includes(`\`${role}\``) || doc.includes(`\`${role}.`)
  || (/\d/.test(role) && doc.includes(`\`${role.replace(/\d+/g, 'N')}`));

test('every asset of every instrument is described in one style doc', { skip }, () => {
  const docs = Object.fromEntries(styleDocs().map((f) => [f, read(f)]));
  const used = new Set();
  for (const folder of readdirSync(instruments).filter((d) => !d.startsWith('.'))) {
    const rs = roles(folder);
    const score = (f) => rs.filter((r) => named(docs[f], r)).length;
    const best = Object.keys(docs).sort((a, b) => score(b) - score(a))[0];
    const missing = rs.filter((r) => !named(docs[best], r));
    assert.deepEqual(missing, [], `${best} leaves out assets of one instrument`);
    assert.ok(!used.has(best), `${best} matches two instruments`);
    used.add(best);
  }
  assert.equal(used.size, 11);
});

test('no doc names an instrument of the library by its product name', { skip }, () => {
  const names = readdirSync(instruments).filter((d) => !d.startsWith('.'));
  for (const f of readdirSync(dir)) {
    const t = read(f).toLowerCase();
    for (const n of names) assert.ok(!t.includes(n.toLowerCase()), `${f} names one of the instruments`);
  }
});
