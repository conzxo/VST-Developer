import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { copyTree } from '../lib/copy.mjs';
import { setupProject } from '../lib/setup.mjs';

const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0, 0x49, 0x45, 0x4e, 0x44]);
const tree = () => {
  const base = join(mkdtempSync(join(tmpdir(), 'copy-')), 'with space');
  const src = join(base, 'src');
  mkdirSync(join(src, 'sub'), { recursive: true });
  writeFileSync(join(src, 'a.md'), 'Hello NAME\n');
  writeFileSync(join(src, 'sub/pic.png'), PNG);
  writeFileSync(join(src, '.DS_Store'), 'finder');
  mkdirSync(join(src, 'sub', '__pycache__'));
  writeFileSync(join(src, 'sub', '__pycache__', 'hdr.cpython-312.pyc'), PNG);
  return { src, dest: join(base, 'dest') };
};

test('copies text through the transform and binaries byte for byte', () => {
  const { src, dest } = tree();
  const r = copyTree(src, dest, { transform: (t) => t.replace('NAME', 'World') });
  assert.deepEqual(r.made.sort(), ['a.md', 'sub/pic.png']);
  assert.equal(readFileSync(join(dest, 'a.md'), 'utf8'), 'Hello World\n');
  assert.ok(readFileSync(join(dest, 'sub/pic.png')).equals(PNG));
  assert.ok(!existsSync(join(dest, '.DS_Store')));
});

test('never overwrites: a second run keeps everything, an existing file is untouched', () => {
  const { src, dest } = tree();
  mkdirSync(dest, { recursive: true });
  writeFileSync(join(dest, 'a.md'), 'mine\n');
  const first = copyTree(src, dest);
  assert.deepEqual(first.skipped, ['a.md']);
  assert.equal(readFileSync(join(dest, 'a.md'), 'utf8'), 'mine\n');
  const second = copyTree(src, dest);
  assert.deepEqual(second.made, []);
  assert.deepEqual(second.skipped.sort(), ['a.md', 'sub/pic.png']);
});

test('rename moves a file to a new relative path', () => {
  const { src, dest } = tree();
  const r = copyTree(src, dest, { rename: (rel) => (rel === 'a.md' ? 'b.md' : rel) });
  assert.ok(r.made.includes('b.md') && existsSync(join(dest, 'b.md')));
});

test('a $ in the plugin name survives setup', () => {
  const dir = join(mkdtempSync(join(tmpdir(), 'dollar-')), 'with space');
  mkdirSync(dir, { recursive: true });
  setupProject(dir, { name: 'Ka$$h', date: '2026-12-04' });
  assert.match(readFileSync(join(dir, 'CLAUDE.md'), 'utf8'), /Ka\$\$h\.md/);
});
