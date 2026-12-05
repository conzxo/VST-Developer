import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { setupProject } from '../lib/setup.mjs';

const cli = fileURLToPath(new URL('../bin/setup-project.mjs', import.meta.url));
const fresh = () => {
  const dir = join(mkdtempSync(join(tmpdir(), 'setup-')), 'with space', 'MyVerb');
  mkdirSync(dir, { recursive: true });
  return dir;
};
const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));

test('writes every template with the plugin name and date filled in', () => {
  const dir = fresh();
  const { made, skipped } = setupProject(dir, { name: 'MyVerb', date: '2026-12-04' });
  assert.deepEqual(skipped, []);
  for (const f of ['MyVerb.md', 'CLAUDE.md', 'README.md', 'docs/00-project/STATUS-AT-A-GLANCE.md',
    'docs/07-logs/SESSION-LOG-2026-12-04.md', 'docs/07-logs/FIX-LOG.md', 'docs/90-reference/PREFERENCES.md',
    'docs/01-design/DESIGN-TEMPLATE.md', 'docs/02-plans/PLAN-TEMPLATE.md']) {
    assert.ok(made.includes(f), f);
  }
  assert.ok(!existsSync(join(dir, 'HANDBOOK.md')) && !existsSync(join(dir, 'docs/07-logs/SESSION-LOG.md')));
  for (const f of walk(dir)) assert.ok(!readFileSync(f, 'utf8').includes('{{'), relative(dir, f));
  assert.match(readFileSync(join(dir, 'CLAUDE.md'), 'utf8'), /MyVerb\.md/);
});

test('a second run makes nothing and keeps everything', () => {
  const dir = fresh();
  const first = setupProject(dir, { name: 'MyVerb', date: '2026-12-04' });
  const second = setupProject(dir, { name: 'MyVerb', date: '2026-12-04' });
  assert.deepEqual(second.made, []);
  assert.deepEqual(second.skipped.sort(), first.made.sort());
});

test("an existing CLAUDE.md is never overwritten", () => {
  const dir = fresh();
  writeFileSync(join(dir, 'CLAUDE.md'), 'my own rules\n');
  const { skipped } = setupProject(dir, { name: 'MyVerb', date: '2026-12-04' });
  assert.ok(skipped.includes('CLAUDE.md'));
  assert.equal(readFileSync(join(dir, 'CLAUDE.md'), 'utf8'), 'my own rules\n');
});

test('a missing folder or a bad name throws a message for the user', () => {
  assert.throws(() => setupProject(join(fresh(), 'nope'), { name: 'X', date: '2026-12-04' }), /doesn't exist/);
  assert.throws(() => setupProject(fresh(), { name: 'a/b', date: '2026-12-04' }), /name/);
  assert.throws(() => setupProject(fresh(), { name: '', date: '2026-12-04' }), /name/);
});

test('the command line reports made and kept files', () => {
  const dir = fresh();
  const run = () => spawnSync(process.execPath, [cli, dir, '--name', 'MyVerb'], { encoding: 'utf8' });
  const a = run();
  assert.equal(a.status, 0, a.stderr);
  assert.match(a.stdout, /^made MyVerb\.md$/m);
  const b = run();
  assert.match(b.stdout, /^kept CLAUDE\.md \(already there\)$/m);
  const bad = spawnSync(process.execPath, [cli, dir], { encoding: 'utf8' });
  assert.notEqual(bad.status, 0);
});
