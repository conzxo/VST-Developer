#!/usr/bin/env node
// npx github:conzxo/VST-Developer              installs the plugin for Claude Code
// npx github:conzxo/VST-Developer --uninstall  removes it
// It only runs Claude Code's own plugin commands, and prints each one first, so nothing happens out of sight.
import { spawnSync } from 'node:child_process';

const REPO = 'conzxo/VST-Developer';
const STEPS = {
  install: [['plugin', 'install', 'vst-developer', '--marketplace', REPO, '--scope', 'user']],
  uninstall: [
    ['plugin', 'uninstall', 'vst-developer@vst-developer', '--scope', 'user'],
    ['plugin', 'marketplace', 'remove', 'vst-developer'],
  ],
};

const args = process.argv.slice(2);
const action = args.length === 0 ? 'install' : args.length === 1 && args[0] === '--uninstall' ? 'uninstall' : null;
if (!action) {
  console.error(`Usage: npx github:${REPO} [--uninstall]`);
  process.exit(2);
}

if (spawnSync('claude', ['--version'], { stdio: 'ignore' }).error) {
  console.error('VST Developer is a Claude Code plugin, and the `claude` command was not found. Install Claude Code first: https://claude.com/claude-code');
  process.exit(1);
}

for (const step of STEPS[action]) {
  console.log(`> claude ${step.join(' ')}`);
  const r = spawnSync('claude', step, { stdio: 'inherit' });
  if (r.status !== 0) process.exit(r.status ?? 1);
}

console.log(action === 'install'
  ? 'VST Developer is installed. Start a new Claude Code session, then describe the plugin you want.'
  : 'VST Developer is removed.');
