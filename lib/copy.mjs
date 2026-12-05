// Copies a folder into another without ever overwriting: what's already there is the user's, and is reported as kept.
import { readdirSync, statSync, readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname, relative, sep } from 'node:path';

const walk = (d, skip) => readdirSync(d).filter((f) => f !== '.DS_Store' && f !== '__pycache__' && !skip.includes(f))
  .flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f), skip) : [join(d, f)]));

export const isBinary = (buf) => buf.subarray(0, 8192).includes(0);

// skip: names of folders and files left behind wherever they are (a build folder, say).
export function copyTree(src, dest, { rename = (rel) => rel, transform, skip = [] } = {}) {
  const made = [];
  const skipped = [];
  for (const file of walk(src, skip).sort()) {
    const rel = rename(relative(src, file).split(sep).join('/'));
    const out = join(dest, rel);
    if (existsSync(out)) { skipped.push(rel); continue; }
    mkdirSync(dirname(out), { recursive: true });
    const buf = readFileSync(file);
    const data = transform && !isBinary(buf) ? transform(buf.toString('utf8'), rel) : buf;
    writeFileSync(out, data, { flag: 'wx' });
    made.push(rel);
  }
  return { made, skipped };
}
