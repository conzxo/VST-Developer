import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const json = (path) => JSON.parse(read(path));

test('plugin.json names the plugin, version, author and license', () => {
  const p = json('.claude-plugin/plugin.json');
  assert.equal(p.name, 'vst-development');
  assert.equal(p.version, '0.1.0');
  assert.equal(p.author.name, 'conz');
  assert.equal(p.license, 'MIT');
});

test('marketplace.json lists the plugin from this folder with the same description', () => {
  const m = json('.claude-plugin/marketplace.json');
  const p = json('.claude-plugin/plugin.json');
  assert.equal(m.name, 'vst-development');
  assert.equal(m.plugins.length, 1);
  assert.equal(m.plugins[0].source, './');
  assert.equal(m.plugins[0].description, p.description);
});

test('package.json is the npx package for the public repo', () => {
  const pkg = json('package.json');
  assert.equal(pkg.name, '@conzxo/vst-development');
  assert.equal(pkg.repository, 'github:conzxo/VST-Development');
  assert.equal(pkg.engines.node, '>=18');
  // A glob after --test needs Node 21+; the runner lists the files itself so Node 18 and 20 work too.
  assert.equal(pkg.scripts.test, 'node tests/run.mjs');
});

test('.gitignore keeps the private docs out with anchored patterns only', () => {
  const lines = read('.gitignore').split(/\r?\n/).map((l) => l.trim());
  for (const l of ['/CLAUDE.md', '/VST-Development.md', '/docs/']) assert.ok(lines.includes(l), `missing ${l}`);
  for (const l of ['CLAUDE.md', 'docs/', 'docs']) assert.ok(!lines.includes(l), `unanchored ${l} would hide templates`);
});

test('LICENSE is MIT with conz as the holder', () => {
  const text = read('LICENSE');
  assert.ok(text.startsWith('MIT License'));
  assert.match(text, /conz/);
});
