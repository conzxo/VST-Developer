import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const json = (path) => JSON.parse(read(path));

test('plugin.json names the plugin, version, author and license', () => {
  const p = json('.claude-plugin/plugin.json');
  assert.equal(p.name, 'vst-developer');
  assert.equal(p.version, '0.1.0');
  assert.equal(p.author.name, 'conz');
  assert.equal(p.license, 'MIT');
});

test('marketplace.json lists the plugin from this folder with the same description', () => {
  const m = json('.claude-plugin/marketplace.json');
  const p = json('.claude-plugin/plugin.json');
  assert.equal(m.name, 'vst-developer');
  assert.equal(m.plugins[0].name, 'vst-developer');
  assert.equal(m.plugins.length, 1);
  assert.equal(m.plugins[0].source, './');
  assert.equal(m.plugins[0].description, p.description);
});

test('package.json is the npx package for the public repo', () => {
  const pkg = json('package.json');
  assert.equal(pkg.name, '@conzxo/vst-developer');
  assert.equal(pkg.repository, 'github:conzxo/VST-Developer');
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

test('the README is VST Developer\'s, with its app icon on top', () => {
  const readme = read('README.md');
  assert.match(readme, /^<h1 align="center">VST Developer/);
  assert.match(readme, /<img src="assets\/logo\.svg" alt="VST Developer logo[^"]*"/);
  assert.match(readme, /\/plugin marketplace add conzxo\/VST-Developer/);
  assert.match(readme, /\/plugin install vst-developer@vst-developer/);
  assert.ok(!/VST[- ]Development|vst-development@/.test(readme), 'the old name is gone from the README');
});

test('the logo is an iOS-style app icon: 1024 square, the rounded-square corner, a gradient', () => {
  const svg = read('assets/logo.svg');
  assert.match(svg, /viewBox="0 0 1024 1024"/);
  assert.match(svg, /<rect width="1024" height="1024" rx="229"/);
  assert.match(svg, /<linearGradient/);
  assert.match(svg, /role="img" aria-label="VST Developer logo/);
});

test('the README shows the look\'s three renders and the author\'s three pedals, each a cut-out picture that ships', () => {
  const readme = read('README.md');
  const renders = [...readme.matchAll(/<img src="(assets\/renders\/[^"]+\.png)" alt="([^"]+)"/g)];
  assert.equal(renders.length, 6);
  for (const name of ['retrograde', 'tone', 'artifacts']) {
    assert.ok(renders.some(([, src]) => src === `assets/renders/${name}.png`), `${name} is shown`);
  }
  for (const [, src, alt] of renders) {
    const png = readFileSync(new URL(`../${src}`, import.meta.url));
    assert.ok(png.length > 20000, `${src} is a real picture`);
    assert.equal(png[25], 6, `${src} is RGBA, so the page shows through around the instrument`);
    assert.ok(alt.length > 20, `${src} has a description`);
  }
});
