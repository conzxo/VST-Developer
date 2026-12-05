import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const installer = fileURLToPath(new URL('../bin/install.mjs', import.meta.url));
const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const pkg = JSON.parse(read('package.json'));
const INSTALL = 'plugin install vst-developer --marketplace conzxo/VST-Developer --scope user';
let root;
let bin;
let calls;

// A stand-in for `claude` that logs its arguments, and fails when FAKE_FAIL starts them.
const FAKE_CLAUDE = `#!/usr/bin/env node
const args = process.argv.slice(2);
require('fs').appendFileSync(process.env.FAKE_CALLS, args.join(' ') + '\\n');
if (process.env.FAKE_FAIL && args.join(' ').startsWith(process.env.FAKE_FAIL)) process.exit(3);
`;

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'vd-install-'));
  bin = join(root, 'bin');
  calls = join(root, 'calls.log');
  mkdirSync(bin);
  writeFileSync(join(bin, 'claude'), FAKE_CLAUDE);
  chmodSync(join(bin, 'claude'), 0o755);
  writeFileSync(calls, '');
});
afterEach(() => rmSync(root, { recursive: true, force: true }));

// node stays reachable; the only `claude` on the PATH is the fake one, or none.
const run = (args = [], { withClaude = true, fail } = {}) => spawnSync(process.execPath, [installer, ...args], {
  encoding: 'utf8',
  env: {
    PATH: [withClaude ? bin : null, dirname(process.execPath)].filter(Boolean).join(':'),
    FAKE_CALLS: calls,
    ...(fail ? { FAKE_FAIL: fail } : {}),
  },
});
const logged = () => readFileSync(calls, 'utf8').split('\n').filter((l) => l.startsWith('plugin'));

test('package.json gives npx one bin, the installer, and ships only it', () => {
  assert.deepEqual(Object.values(pkg.bin ?? {}), ['bin/install.mjs']);
  assert.deepEqual(pkg.files, ['bin/install.mjs']);
  assert.ok(read('bin/install.mjs').startsWith('#!/usr/bin/env node\n'));
});

test('installs the plugin for the user from the GitHub marketplace in one command', () => {
  const r = run();
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(logged(), [INSTALL]);
  assert.ok(r.stdout.includes(`> claude ${INSTALL}`), r.stdout);
  assert.match(r.stdout, /Start a new Claude Code session/);
});

test('--uninstall removes the plugin, then the marketplace', () => {
  const r = run(['--uninstall']);
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(logged(), [
    'plugin uninstall vst-developer@vst-developer --scope user',
    'plugin marketplace remove vst-developer',
  ]);
  assert.match(r.stdout, /VST Developer is removed/);
});

test('a failing step stops the rest and passes on its exit code', () => {
  const r = run(['--uninstall'], { fail: 'plugin uninstall' });
  assert.equal(r.status, 3);
  assert.deepEqual(logged(), ['plugin uninstall vst-developer@vst-developer --scope user']);
});

test('without claude on the PATH it says so and runs nothing', () => {
  const r = run([], { withClaude: false });
  assert.equal(r.status, 1);
  assert.match(r.stderr, /Claude Code/);
  assert.doesNotMatch(r.stderr, /at .*install\.mjs/, 'a message, not a stack trace');
  assert.deepEqual(logged(), []);
});

test('any other argument prints the usage and runs nothing', () => {
  for (const args of [['--uninstal'], ['--uninstall', 'extra'], ['install']]) {
    const r = run(args);
    assert.equal(r.status, 2, args.join(' '));
    assert.match(r.stderr, /Usage: npx github:conzxo\/VST-Developer \[--uninstall\]/);
  }
  assert.deepEqual(logged(), []);
});

test('the README gives the npx line, the same command by hand, and the uninstall line', () => {
  const readme = read('README.md');
  assert.match(readme, /```bash\nnpx github:conzxo\/VST-Developer\n```/);
  assert.ok(readme.includes(`claude ${INSTALL}`), 'the by-hand command matches the installer');
  assert.match(readme, /npx github:conzxo\/VST-Developer --uninstall/);
});
