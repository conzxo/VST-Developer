import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { setupProject } from '../lib/setup.mjs';
import { gather, renderReport } from '../lib/report.mjs';

const cli = fileURLToPath(new URL('../bin/report.mjs', import.meta.url));

const STATUS = `# Status

Updated: 2026-12-04

| Part | Weight | Done % | Points | State | Where its truth lives |
|---|---|---|---|---|---|
| Design | 20 | 100 | 20.0 | approved | docs/01-design/d.md |
| Reverb engine | 80 | 25 | 20.0 | building | tests/engine.test.mjs |

**Total: 40.0 / 100**
`;
const CHANGES = `# Changelog

## 2026-12-04: the engine's first tail

**Verified:** 12/12 tests pass. **Not verified:** not heard in a host.

## 2026-12-03: the \`tail\` code

**Verified:** \`npm test\` passes.

## 2026-12-03: design approved

**Verified:** docs only.
`;

function project() {
  const dir = join(mkdtempSync(join(tmpdir(), 'report-')), 'with space', 'MyVerb');
  mkdirSync(dir, { recursive: true });
  setupProject(dir, { name: 'MyVerb', date: '2026-12-04' });
  writeFileSync(join(dir, 'docs/00-project/STATUS-AT-A-GLANCE.md'), STATUS);
  writeFileSync(join(dir, 'docs/07-logs/CHANGELOG.md'), CHANGES);
  const hb = join(dir, 'MyVerb.md');
  writeFileSync(hb, readFileSync(hb, 'utf8')
    .replace(/## Next steps\n\n[\s\S]*?\n\n/, '## Next steps\n\n- Tune the tail\n- Build the window\n\n')
    .replace(/## Known problems\n\n[\s\S]*?\n\n/, '## Known problems\n\n- Clicks at high feedback\n\n')
    .replace(/## New feature ideas\n\n[\s\S]*?\n\n/, '## New feature ideas\n\n- A freeze switch\n\n'));
  return dir;
}

test('gathers the status, lists and recent changes from the project', () => {
  const d = gather(project(), { today: '2026-12-04' });
  assert.equal(d.name, 'MyVerb');
  assert.equal(d.total, 40);
  assert.equal(d.parts.length, 2);
  assert.deepEqual(d.next, ['Tune the tail', 'Build the window']);
  assert.deepEqual(d.better, ['Clicks at high feedback']);
  assert.deepEqual(d.ideas, ['A freeze switch']);
  assert.deepEqual(d.recent[0], { date: '2026-12-04', title: "the engine's first tail", verified: '12/12 tests pass.', notVerified: 'not heard in a host.' });
  assert.equal(d.recent.length, 3);
  assert.deepEqual([d.recent[1].title, d.recent[1].verified], ['the tail code', 'npm test passes.']);
});

test('history keeps one entry per date', () => {
  const dir = project();
  writeFileSync(join(dir, 'docs/00-project/report-history.json'), JSON.stringify([{ date: '2026-12-03', total: 20 }, { date: '2026-12-04', total: 30 }]));
  assert.deepEqual(gather(dir, { today: '2026-12-04' }).history, [{ date: '2026-12-03', total: 20 }, { date: '2026-12-04', total: 40 }]);
});

test('the page is self-contained, names every part and the total, and follows the wording rules', () => {
  const html = renderReport(gather(project(), { today: '2026-12-04' }));
  for (const s of ['MyVerb', 'Design', 'Reverb engine', '40.0', 'Clicks at high feedback', 'A freeze switch', 'Tune the tail']) assert.ok(html.includes(s), s);
  assert.match(html, /<meta http-equiv="refresh" content="20">/);
  assert.ok(!/<script src|http(s)?:\/\//.test(html));
  assert.ok(!html.includes('—'));
});

test('the command writes the page and history, and refuses a broken table', () => {
  const dir = project();
  const ok = spawnSync(process.execPath, [cli, dir], { encoding: 'utf8' });
  assert.equal(ok.status, 0, ok.stderr);
  assert.ok(existsSync(join(dir, 'docs/00-project/REPORT.html')));
  assert.equal(JSON.parse(readFileSync(join(dir, 'docs/00-project/report-history.json'), 'utf8')).length, 1);

  const bad = project();
  writeFileSync(join(bad, 'docs/00-project/STATUS-AT-A-GLANCE.md'), STATUS.replace('**Total: 40.0 / 100**', '**Total: 55.0 / 100**'));
  const no = spawnSync(process.execPath, [cli, bad], { encoding: 'utf8' });
  assert.equal(no.status, 1);
  assert.match(no.stdout + no.stderr, /total/i);
  assert.ok(!existsSync(join(bad, 'docs/00-project/REPORT.html')));
});

test("README.md and CLAUDE.md are never taken for the handbook; the folder's name wins", () => {
  const dir = project();
  writeFileSync(join(dir, 'README.md'), '# Readme\n\n## Next steps\n\n- not this one\n');
  writeFileSync(join(dir, 'Another.md'), '# Another\n\n## Next steps\n\n- nor this\n');
  const d = gather(dir, { today: '2026-12-04' });
  assert.equal(d.name, 'MyVerb');
  assert.deepEqual(d.next, ['Tune the tail', 'Build the window']);
});

test("a fresh project's report shows its next step and the templates teach the checked labels", () => {
  const dir = join(mkdtempSync(join(tmpdir(), 'fresh-')), 'Fresh');
  mkdirSync(dir);
  setupProject(dir, { name: 'Fresh', date: '2026-12-04' });
  const d = gather(dir, { today: '2026-12-04' });
  assert.ok(d.next.length > 0, 'next steps empty');
  assert.ok(d.recent[0].verified, 'changelog template entry has no **Verified:** line');
  assert.match(readFileSync(join(dir, 'CLAUDE.md'), 'utf8'), /\*\*Verified:\*\*.*\*\*Not verified:\*\*/s);
  assert.ok(!/node bin\//.test(readFileSync(join(dir, 'Fresh.md'), 'utf8')), 'handbook gives a command that only works inside the plugin');
});

test('numbered and starred lists count as bullets', () => {
  const dir = project();
  const hb = join(dir, 'MyVerb.md');
  writeFileSync(hb, readFileSync(hb, 'utf8').replace('- Tune the tail\n- Build the window', '1. Tune the tail\n* Build the window'));
  assert.deepEqual(gather(dir, { today: '2026-12-04' }).next, ['Tune the tail', 'Build the window']);
});
