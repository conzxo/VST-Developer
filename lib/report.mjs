import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join, basename } from 'node:path';
import { parseStatus } from './status.mjs';

const RECENT = 10;
const STATUS = 'docs/00-project/STATUS-AT-A-GLANCE.md';
const HISTORY = 'docs/00-project/report-history.json';
const CHANGELOG = 'docs/07-logs/CHANGELOG.md';

// The page shows plain text, so markdown code ticks come off.
const plain = (s) => s.replace(/`/g, '');
const read = (dir, rel) => (existsSync(join(dir, rel)) ? readFileSync(join(dir, rel), 'utf8').replace(/\r\n/g, '\n') : '');

const ITEM = /^\s*(?:[-*]|\d+[.)])\s+(.*)$/;

function bullets(md, heading) {
  const m = md.match(new RegExp(`^## ${heading}[^\\n]*\\n([\\s\\S]*?)(?=^## |(?![\\s\\S]))`, 'm'));
  return m ? m[1].split('\n').map((l) => l.match(ITEM)?.[1].trim()).filter(Boolean) : [];
}

// The handbook is the root page with a "## Next steps" heading; README.md and CLAUDE.md never count, and when
// several qualify the one named after the project's folder wins.
const NOT_HANDBOOKS = new Set(['README.md', 'CLAUDE.md']);

function handbook(dir) {
  const found = readdirSync(dir).filter((f) => f.endsWith('.md') && !NOT_HANDBOOKS.has(f)).sort()
    .map((f) => ({ name: f.replace(/\.md$/, ''), md: read(dir, f) }))
    .filter((h) => /^## Next steps/m.test(h.md));
  return found.find((h) => h.name === basename(dir)) ?? found[0] ?? { name: basename(dir), md: '' };
}

function recentChanges(md) {
  const out = [];
  for (const block of md.split(/^(?=## \d{4}-\d{2}-\d{2})/m).slice(1, RECENT + 1)) {
    const head = block.match(/^## (\d{4}-\d{2}-\d{2})[^:]*:\s*(.*)$/m);
    if (!head) continue;
    const field = (label) => block.match(new RegExp(`\\*\\*${label}:\\*\\*\\s*(.*?)(?=\\s*\\*\\*|\\n\\n|$)`, 's'))?.[1].replace(/\s+/g, ' ').trim() ?? '';
    out.push({ date: head[1], title: plain(head[2].trim()), verified: plain(field('Verified')), notVerified: plain(field('Not verified')) });
  }
  return out;
}

export function gather(projectDir, { today = new Date().toLocaleDateString('en-CA') } = {}) {
  const status = parseStatus(read(projectDir, STATUS));
  const { name, md } = handbook(projectDir);
  const old = existsSync(join(projectDir, HISTORY)) ? JSON.parse(read(projectDir, HISTORY)) : [];
  const history = [...old.filter((h) => h.date !== today), { date: today, total: status.total ?? 0 }]
    .sort((a, b) => a.date.localeCompare(b.date));
  return {
    name, updated: status.updated, parts: status.parts, total: status.total, problems: status.problems, history,
    next: bullets(md, 'Next steps'), better: bullets(md, 'Known problems'), ideas: bullets(md, 'New feature ideas'),
    recent: recentChanges(read(projectDir, CHANGELOG)),
  };
}

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const list = (items, empty) => (items.length ? `<ul>${items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>` : `<p class="quiet">${empty}</p>`);

function line(history) {
  const w = 560, h = 140, pad = 24;
  const x = (i) => pad + (history.length < 2 ? (w - 2 * pad) / 2 : (i * (w - 2 * pad)) / (history.length - 1));
  const y = (t) => h - pad - (t / 100) * (h - 2 * pad);
  const pts = history.map((p, i) => `${x(i).toFixed(1)},${y(p.total).toFixed(1)}`).join(' ');
  const dots = history.map((p, i) => `<circle cx="${x(i).toFixed(1)}" cy="${y(p.total).toFixed(1)}" r="3"><title>${esc(p.date)}: ${p.total.toFixed(1)}</title></circle>`).join('');
  return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Progress over time"><line x1="${pad}" y1="${y(0)}" x2="${w - pad}" y2="${y(0)}" class="axis"/><polyline points="${pts}"/>${dots}</svg>`;
}

export function renderReport(d) {
  const bars = d.parts.map((p) => `<div class="part"><div class="row"><span>${esc(p.part)}</span><span>${p.done}% of ${p.weight}, ${esc(p.state)}</span></div><div class="track"><div class="fill" style="width:${Math.max(0, Math.min(100, p.done))}%"></div></div></div>`).join('');
  const done = d.recent.map((r) => `<li><b>${esc(r.date)}</b> ${esc(r.title)}<br><span class="quiet">Checked: ${esc(r.verified || 'not recorded')}${r.notVerified ? `. Not checked: ${esc(r.notVerified)}` : ''}</span></li>`).join('');
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta http-equiv="refresh" content="20">
<meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(d.name)}: progress</title>
<style>
body{font:15px/1.5 ui-sans-serif,-apple-system,"Segoe UI",sans-serif;color:#222;background:#f6f5f2;margin:0}
main{max-width:720px;margin:0 auto;padding:32px 20px}h1{font-size:26px;margin:0}h2{font-size:17px;margin:32px 0 8px}
.total{font-size:44px;font-weight:700;margin:8px 0 0}.quiet{color:#666}.part{margin:10px 0}.row{display:flex;justify-content:space-between;gap:12px}
.track{height:10px;background:#e4e2dc;border-radius:5px;overflow:hidden}.fill{height:100%;background:#4a6b5d}
svg{width:100%;height:auto}polyline{fill:none;stroke:#4a6b5d;stroke-width:2}circle{fill:#4a6b5d}.axis{stroke:#ccc}
li{margin:6px 0}
</style></head><body><main>
<h1>${esc(d.name)}</h1><p class="quiet">Updated ${esc(d.updated ?? 'never')}</p>
<p class="total">${(d.total ?? 0).toFixed(1)} <span class="quiet">of 100</span></p>
<h2>Parts</h2>${bars}
<h2>Progress over time</h2>${line(d.history)}
<h2>Done, and how it was checked</h2>${done ? `<ul>${done}</ul>` : '<p class="quiet">Nothing logged yet.</p>'}
<h2>What could be better</h2>${list(d.better, 'Nothing known.')}
<h2>New features</h2>${list(d.ideas, 'No ideas waiting.')}
<h2>Next</h2>${list(d.next, 'Nothing listed.')}
</main></body></html>
`;
}
