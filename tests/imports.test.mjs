import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { resolveImports, readImportMap } from '../lib/imports.mjs';

const root = () => join(mkdtempSync(join(tmpdir(), 'imports-')), 'with space');
const put = (r, f, text) => { mkdirSync(dirname(join(r, f)), { recursive: true }); writeFileSync(join(r, f), text); };

test('follows a bare name through the import map and relative chains', () => {
  const r = root();
  put(r, 'page/index.html', `<script type="importmap">{"imports": {"three": "./vendor/three.module.js",
    "three/addons/": "./vendor/jsm/"}}</script>
<script type="module">import * as THREE from 'three'; import { A } from 'three/addons/a/A.js'; import './local.js';</script>`);
  put(r, 'page/local.js', "export const x = 1;\n");
  put(r, 'page/vendor/three.module.js', "import { core } from './three.core.js';\nexport { core };\n");
  put(r, 'page/vendor/three.core.js', "export const core = 1;\n");
  put(r, 'page/vendor/jsm/a/A.js', "import { B } from '../b/B.js';\nimport * as T from 'three';\nexport const A = B;\n");
  put(r, 'page/vendor/jsm/b/B.js', "export const B = 2;\n");
  const { files, missing } = resolveImports([join(r, 'page/index.html')]);
  assert.deepEqual(missing, []);
  for (const f of ['local.js', 'vendor/three.module.js', 'vendor/three.core.js', 'vendor/jsm/a/A.js', 'vendor/jsm/b/B.js']) {
    assert.ok(files.includes(join(r, 'page', f)), f);
  }
});

test('a missing file and a network import are reported', () => {
  const r = root();
  put(r, 'index.html', `<script type="importmap">{"imports": {"three": "https://cdn.example/three.js"}}</script>
<script type="module">import 'three'; import './gone.js'; const later = () => import('./lazy.js');</script>`);
  const { missing } = resolveImports([join(r, 'index.html')]);
  assert.ok(missing.some((m) => /network/.test(m) && m.includes('three')), missing.join('\n'));
  assert.ok(missing.some((m) => m.includes('gone.js')));
  assert.ok(missing.some((m) => /dynamic/.test(m) && m.includes('lazy.js')));
});

test('a js entry uses the map it is given', () => {
  const r = root();
  put(r, 'a.js', "import 'three';\n");
  put(r, 'three.js', '');
  const { missing } = resolveImports([join(r, 'a.js')], { importMap: { three: './three.js' }, base: r });
  assert.deepEqual(missing, []);
  assert.deepEqual(readImportMap('<script type="importmap">{"imports":{"x":"./y.js"}}</script>'), { x: './y.js' });
});

const vendor = fileURLToPath(new URL('../kit/look/viewer/vendor/three', import.meta.url));
const manifest = join(vendor, 'manifest.json');
test('every bundled three.js file is in the manifest with its hash', { skip: !existsSync(manifest) && 'three.js not bundled yet' }, () => {
  const m = JSON.parse(readFileSync(manifest, 'utf8'));
  assert.equal(m.version, '0.170.0');
  for (const [f, sha] of Object.entries(m.files)) {
    assert.equal(createHash('sha256').update(readFileSync(join(vendor, f))).digest('hex'), sha, f);
  }
  assert.ok(existsSync(join(vendor, 'LICENSE')));
});

const pages = ['viewer/index.html', 'instrument/index.html']
  .map((p) => fileURLToPath(new URL(`../kit/look/${p}`, import.meta.url))).filter(existsSync);
test('the kit pages load nothing from the network and miss no file', { skip: !pages.length && 'no pages yet' }, () => {
  for (const p of pages) assert.deepEqual(resolveImports([p]).missing, [], p);
});
