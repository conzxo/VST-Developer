import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { loadPatterns, scanText, publishableFiles, scanTree } from '../lib/names.mjs';

const cli = fileURLToPath(new URL('../bin/scan-names.mjs', import.meta.url));
const suite = fileURLToPath(new URL('..', import.meta.url));
const gitignore = readFileSync(new URL('../.gitignore', import.meta.url), 'utf8');
const ownList = fileURLToPath(new URL('../banned-names.json', import.meta.url));

// A stand-in list, so these tests never name anything real.
const LIST = { patterns: [{ label: 'other maker', re: 'acme ?audio|\\bzz9\\b' }, { label: 'private folder', re: 'my-secret-dir/' }] };
const patterns = () => {
  const dir = mkdtempSync(join(tmpdir(), 'list-'));
  writeFileSync(join(dir, 'banned-names.json'), JSON.stringify(LIST));
  return loadPatterns(join(dir, 'banned-names.json'));
};

test('finds a listed name in any case, with its line', () => {
  const hits = scanText('first\nbuilt like ACME Audio and zz9\n', 'a.md', patterns());
  assert.deepEqual(hits.map((h) => [h.file, h.line, h.match]), [['a.md', 2, 'ACME Audio'], ['a.md', 2, 'zz9']]);
});

test('word boundaries in the list keep ordinary words clean', () => {
  assert.deepEqual(scanText('zz90 xzz9 fine', 'a.md', patterns()), []);
});

const repo = () => {
  const root = join(mkdtempSync(join(tmpdir(), 'names-')), 'with space');
  mkdirSync(join(root, 'templates/project/docs'), { recursive: true });
  spawnSync('git', ['init', '-q'], { cwd: root });
  writeFileSync(join(root, '.gitignore'), gitignore);
  writeFileSync(join(root, 'banned-names.json'), JSON.stringify(LIST));
  writeFileSync(join(root, 'CLAUDE.md'), 'private notes about Acme Audio\n');
  mkdirSync(join(root, 'docs'));
  writeFileSync(join(root, 'docs/log.md'), 'acme audio history\n');
  writeFileSync(join(root, 'templates/project/CLAUDE.md'), 'read the handbook first\n');
  writeFileSync(join(root, 'templates/project/docs/RULES.md'), 'tests first\n');
  writeFileSync(join(root, 'logo.bin'), Buffer.concat([Buffer.from([0]), Buffer.from('acme audio')]));
  return root;
};

test('publishable files follow the ignore file, keep the templates, skip binaries and the list itself', () => {
  const root = repo();
  const files = publishableFiles(root);
  assert.ok(files.includes('templates/project/CLAUDE.md'));
  assert.ok(files.includes('templates/project/docs/RULES.md'));
  for (const hidden of ['CLAUDE.md', 'docs/log.md', 'logo.bin', 'banned-names.json']) assert.ok(!files.includes(hidden), hidden);
  assert.deepEqual(scanTree(root, patterns()), []);
});

test('the command line fails on a published hit, passes when clean, and needs a list', () => {
  const root = repo();
  const run = (...a) => spawnSync(process.execPath, [cli, ...a], { encoding: 'utf8' });
  const clean = run(root);
  assert.equal(clean.status, 0);
  assert.match(clean.stdout, /No banned names in \d+ files\./);
  writeFileSync(join(root, 'templates/project/README.md'), 'built like Acme Audio\n');
  const dirty = run(root);
  assert.equal(dirty.status, 1);
  assert.match(dirty.stdout, /templates\/project\/README\.md:1 {2}other maker {2}"Acme Audio"/);
  const missing = run(root, '--names', join(root, 'nope.json'));
  assert.equal(missing.status, 2);
  assert.match(missing.stderr, /No list of banned names/);
});

// The owner's own list is private; these run only where it exists.
const own = existsSync(ownList) ? JSON.parse(readFileSync(ownList, 'utf8')) : null;
test("the owner's list catches every sample and passes every clean word", { skip: !own && 'private list not here' }, () => {
  const p = loadPatterns(ownList);
  for (const s of own.samples) assert.ok(scanText(s, 'x', p).length > 0, `missed a sample (#${own.samples.indexOf(s)})`);
  for (const c of own.clean) assert.deepEqual(scanText(c, 'x', p), [], `flagged a clean word (#${own.clean.indexOf(c)})`);
});

test("this suite's publishable files contain none of the owner's names", { skip: !own && 'private list not here' }, () => {
  assert.deepEqual(scanTree(suite, loadPatterns(ownList)), []);
});

test('a name wrapped across a line break is still found, on the line it starts', () => {
  const hits = scanText('one\nbuilt like Acme\n  Audio here\n', 'a.md', patterns());
  assert.deepEqual(hits.map((h) => [h.line, h.label]), [[2, 'other maker']]);
});

test('a listed name in a published file path is found', () => {
  const root = repo();
  writeFileSync(join(root, 'templates/project/acmeaudio-notes.md'), 'clean\n');
  assert.ok(scanTree(root, patterns()).some((h) => h.file === 'templates/project/acmeaudio-notes.md' && h.label === 'other maker'));
});

// Names hide inside binary files too: a model's node and material names, a picture's text chunks, a light file's
// header. Those parts are read; the rest of a binary file is not.
const glb = (json) => {
  const body = Buffer.from(JSON.stringify(json).padEnd(Math.ceil(JSON.stringify(json).length / 4) * 4, ' '));
  const head = Buffer.alloc(20);
  head.write('glTF', 0); head.writeUInt32LE(2, 4); head.writeUInt32LE(20 + body.length + 8, 8);
  head.writeUInt32LE(body.length, 12); head.write('JSON', 16);
  return Buffer.concat([head, body, Buffer.from([8, 0, 0, 0]), Buffer.from('BIN\0'), Buffer.alloc(8)]);
};
const png = (type, data) => {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const chunk = Buffer.concat([len, Buffer.from(type), data, Buffer.alloc(4)]);
  const ihdr = Buffer.concat([Buffer.from([0, 0, 0, 13]), Buffer.from('IHDR'), Buffer.alloc(13), Buffer.alloc(4)]);
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), ihdr, chunk,
    Buffer.from([0, 0, 0, 0]), Buffer.from('IEND'), Buffer.alloc(4)]);
};
const hdr = (comment) => Buffer.concat([Buffer.from(`#?RADIANCE\n# ${comment}\nFORMAT=32-bit_rle_rgbe\n\n-Y 1 +X 2\n`),
  Buffer.from([2, 2, 0, 2, 0, 0, 0, 0])]);

test('a listed name inside a model, a picture or a light file is found', async () => {
  const { deflateSync } = await import('node:zlib');
  const root = repo();
  const dir = join(root, 'templates/project');
  writeFileSync(join(dir, 'pedal.glb'), glb({ nodes: [{ name: 'acmeaudio_knob' }], materials: [{ name: 'mat_metal' }] }));
  writeFileSync(join(dir, 'a.png'), png('tEXt', Buffer.from('Author\0zz9 studio')));
  writeFileSync(join(dir, 'b.png'), png('zTXt', Buffer.concat([Buffer.from('Comment\0\0'), deflateSync('made for ACME AUDIO')])));
  writeFileSync(join(dir, 'c.png'), png('iTXt', Buffer.from('Title\0\0\0\0\0zz9 pedal')));
  writeFileSync(join(dir, 'room.hdr'), hdr('made by acme audio'));
  const hit = new Set(scanTree(root, patterns()).map((h) => h.file));
  for (const f of ['pedal.glb', 'a.png', 'b.png', 'c.png', 'room.hdr']) assert.ok(hit.has(`templates/project/${f}`), f);
});

test('clean models, pictures and light files pass', () => {
  const root = repo();
  const dir = join(root, 'templates/project');
  writeFileSync(join(dir, 'pedal.glb'), glb({ nodes: [{ name: 'knob_1' }], materials: [{ name: 'mat_metal' }] }));
  writeFileSync(join(dir, 'a.png'), png('tEXt', Buffer.from('Software\0Blender')));
  writeFileSync(join(dir, 'room.hdr'), hdr('made by the kit'));
  assert.deepEqual(scanTree(root, patterns()), []);
});
