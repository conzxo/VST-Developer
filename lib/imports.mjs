// Follows a page's module imports through its import map, so a test can prove the page needs no network and no file
// that isn't there. Static imports and re-exports are followed; a dynamic import() is reported, not followed.
import { readFileSync, existsSync } from 'node:fs';
import { dirname, resolve, extname } from 'node:path';

const STATIC = /(?:^|[;\n])\s*(?:import|export)\s+(?:[\w*{}\s,$]+?\s+from\s+)?['"]([^'"\n]+)['"]/g;
const DYNAMIC = /\bimport\(\s*['"]([^'"\n]+)['"]\s*\)/g;
const NETWORK = /^[a-z]+:\/\//i;

export function readImportMap(html) {
  const m = html.match(/<script\s+type=["']importmap["'][^>]*>([\s\S]*?)<\/script>/i);
  return m ? JSON.parse(m[1]).imports ?? {} : {};
}

function mapSpecifier(spec, map) {
  if (map[spec] !== undefined) return map[spec];
  const prefix = Object.keys(map).filter((k) => k.endsWith('/') && spec.startsWith(k)).sort((a, b) => b.length - a.length)[0];
  return prefix ? map[prefix] + spec.slice(prefix.length) : null;
}

function moduleSources(file) {
  const text = readFileSync(file, 'utf8');
  if (!['.html', '.htm'].includes(extname(file))) return [text];
  const inline = [...text.matchAll(/<script\s+type=["']module["'][^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1]);
  const srcs = [...text.matchAll(/<script\s+[^>]*type=["']module["'][^>]*\bsrc=["']([^"']+)["']/gi)]
    .map((m) => `import '${m[1].startsWith('.') || m[1].startsWith('/') ? m[1] : `./${m[1]}`}';`);
  return [...inline, ...srcs];
}

export function resolveImports(entries, { importMap, base } = {}) {
  const files = new Set();
  const missing = [];
  const queue = entries.map((e) => resolve(e));
  const html = entries.find((e) => ['.html', '.htm'].includes(extname(e)));
  const map = importMap ?? (html ? readImportMap(readFileSync(html, 'utf8')) : {});
  const mapBase = base ?? dirname(resolve(html ?? entries[0]));
  while (queue.length) {
    const file = queue.shift();
    if (files.has(file)) continue;
    files.add(file);
    for (const text of moduleSources(file)) {
      for (const [, spec] of text.matchAll(DYNAMIC)) missing.push(`${file}: dynamic import of ${spec} is not followed`);
      for (const [, spec] of text.matchAll(STATIC)) {
        let target;
        if (spec.startsWith('.') || spec.startsWith('/')) target = resolve(dirname(file), spec);
        else {
          const mapped = mapSpecifier(spec, map);
          if (mapped === null) { missing.push(`${file}: ${spec} is in no import map`); continue; }
          if (NETWORK.test(mapped)) { missing.push(`${file}: ${spec} loads from the network (${mapped})`); continue; }
          target = resolve(mapBase, mapped);
        }
        if (NETWORK.test(spec)) { missing.push(`${file}: ${spec} loads from the network`); continue; }
        if (!existsSync(target)) { missing.push(`${file}: ${spec} -> ${target} doesn't exist`); continue; }
        queue.push(target);
      }
    }
  }
  return { files: [...files], missing };
}
