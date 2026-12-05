// Copies the three.js files the kit's preview imports, and everything they import, from an unpacked three package
// into kit/look/viewer/vendor/three/, with its LICENSE and a manifest of sha256 hashes. The owner runs it once per
// three.js version; it downloads nothing (unpack the package first, with the owner's OK).
//   node tools/vendor-three.mjs <unpacked three package dir>
import { mkdtempSync, writeFileSync, mkdirSync, copyFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative, dirname, sep } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { resolveImports } from '../lib/imports.mjs';

const ADDONS = ['controls/OrbitControls.js', 'loaders/GLTFLoader.js', 'loaders/RGBELoader.js', 'math/ConvexHull.js',
  'postprocessing/EffectComposer.js', 'postprocessing/RenderPass.js', 'postprocessing/GTAOPass.js',
  'postprocessing/OutputPass.js', 'postprocessing/SMAAPass.js', 'postprocessing/Pass.js'];
const OUT = fileURLToPath(new URL('../kit/look/viewer/vendor/three', import.meta.url));

const pkg = process.argv[2];
if (!pkg) { console.error('Usage: node tools/vendor-three.mjs <unpacked three package dir>'); process.exit(2); }
const { version } = JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8'));
const entry = join(mkdtempSync(join(tmpdir(), 'vendor-')), 'entry.js');
writeFileSync(entry, ["import 'three';", ...ADDONS.map((a) => `import 'three/addons/${a}';`)].join('\n'));
const { files, missing } = resolveImports([entry], {
  importMap: { three: join(pkg, 'build/three.module.js'), 'three/addons/': `${join(pkg, 'examples/jsm')}/` }, base: pkg,
});
if (missing.length) { console.error(missing.join('\n')); process.exit(1); }
const manifest = { version, files: {} };
for (const f of files.filter((f) => f !== entry).sort()) {
  const rel = relative(pkg, f).split(sep).join('/');
  mkdirSync(dirname(join(OUT, rel)), { recursive: true });
  copyFileSync(f, join(OUT, rel));
  manifest.files[rel] = createHash('sha256').update(readFileSync(f)).digest('hex');
}
copyFileSync(join(pkg, 'LICENSE'), join(OUT, 'LICENSE'));
writeFileSync(join(OUT, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`);
console.log(`three.js ${version}: ${Object.keys(manifest.files).length} files copied to ${relative(process.cwd(), OUT)}`);
