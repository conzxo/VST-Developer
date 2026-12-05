// Keeps names out of published files: a project's own private list of words (another maker's product, a reference's
// name, a real name) that must never ship. The list lives in a git-ignored JSON file, so the list itself never ships.
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join, extname } from 'node:path';
import { inflateSync } from 'node:zlib';

export function loadPatterns(path) {
  const { patterns } = JSON.parse(readFileSync(path, 'utf8'));
  return patterns.map(({ label, re }) => ({ label, re: new RegExp(re, 'gi') }));
}

// Scans the text with every run of whitespace collapsed to one space, so a name wrapped across a line break in
// Markdown is still found; each hit reports the original line it starts on.
export function scanText(text, file, patterns) {
  let flat = '';
  const lineAt = [];
  let line = 1;
  let inSpace = false;
  for (const ch of text) {
    if (/\s/.test(ch)) {
      if (!inSpace) { flat += ' '; lineAt.push(line); inSpace = true; }
      if (ch === '\n') line += 1;
    } else {
      flat += ch;
      lineAt.push(line);
      inSpace = false;
    }
  }
  const hits = [];
  for (const { label, re } of patterns) {
    for (const m of flat.matchAll(re)) hits.push({ file, line: lineAt[m.index], label, match: m[0] });
  }
  return hits.sort((a, b) => a.line - b.line);
}

const isBinary = (buf) => buf.subarray(0, 8192).includes(0);

function allFiles(root) {
  const r = spawnSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '-z'], { cwd: root });
  if (r.status !== 0) throw new Error(`Not a git folder, so the publishable files are unknown: ${root}`);
  return r.stdout.toString('utf8').split('\0').filter(Boolean);
}

export function publishableFiles(root) {
  return allFiles(root).filter((f) => !isBinary(readFileSync(join(root, f))));
}

// The text a binary file carries: a model's JSON chunk (node and material names), a picture's text chunks, a light
// file's header. The rest of a binary file is never read as text.
export function binaryText(file, buf) {
  const ext = extname(file).toLowerCase();
  if (ext === '.glb' && buf.length >= 20 && buf.toString('latin1', 0, 4) === 'glTF') {
    return buf.toString('utf8', 20, 20 + buf.readUInt32LE(12));
  }
  if (ext === '.png') {
    const out = [];
    for (let at = 8; at + 8 <= buf.length;) {
      const len = buf.readUInt32BE(at);
      const type = buf.toString('latin1', at + 4, at + 8);
      const data = buf.subarray(at + 8, at + 8 + len);
      if (type === 'tEXt') out.push(data.toString('latin1').replace(/\0/g, ' '));
      if (type === 'zTXt' || type === 'iTXt') {
        const key = data.indexOf(0);
        if (type === 'zTXt') out.push(data.toString('latin1', 0, key), inflateSync(data.subarray(key + 2)).toString('latin1'));
        else {
          const compressed = data[key + 1] === 1;
          let rest = data.subarray(key + 3);
          for (let i = 0; i < 2; i += 1) rest = rest.subarray(rest.indexOf(0) + 1);
          out.push(data.toString('latin1', 0, key), (compressed ? inflateSync(rest) : rest).toString('utf8'));
        }
      }
      if (type === 'IEND') break;
      at += 12 + len;
    }
    return out.join('\n');
  }
  if (ext === '.hdr') {
    const end = buf.indexOf('\n\n');
    return buf.toString('latin1', 0, end < 0 ? Math.min(buf.length, 4096) : end);
  }
  return '';
}

export function scanTree(root, patterns) {
  // A file's path is published too, so it's scanned as line 0.
  const text = publishableFiles(root).flatMap((f) => [
    ...scanText(f, f, patterns).map((h) => ({ ...h, line: 0 })),
    ...scanText(readFileSync(join(root, f), 'utf8'), f, patterns),
  ]);
  const binary = allFiles(root).filter((f) => ['.glb', '.png', '.hdr'].includes(extname(f).toLowerCase()))
    .flatMap((f) => {
      const buf = readFileSync(join(root, f));
      if (!isBinary(buf)) return [];
      return scanText(binaryText(f, buf), f, patterns).map((h) => ({ ...h, line: 0 }))
        .concat(scanText(f, f, patterns).map((h) => ({ ...h, line: 0 })));
    });
  return [...text, ...binary];
}
