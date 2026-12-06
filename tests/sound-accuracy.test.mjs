// SPDX-License-Identifier: MIT
// Copyright (c) 2026 conz
// The `sound` and `accuracy` skills: their shape, the rules and order they carry, and how they call the kits.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readSkill, checkSkill } from '../lib/skills.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const SKILLS = ['sound', 'accuracy'];
const dir = (s) => join(root, 'skills', s);
const pages = (s) => [join(dir(s), 'SKILL.md'),
  ...(existsSync(join(dir(s), 'reference'))
    ? readdirSync(join(dir(s), 'reference'), { recursive: true }).filter((f) => f.endsWith('.md'))
      .map((f) => join(dir(s), 'reference', f))
    : [])];
const text = (s) => pages(s).map((p) => readFileSync(p, 'utf8')).join('\n');

test('both skills pass the skill check, with the brief\'s triggers', () => {
  for (const s of SKILLS) {
    const skill = readSkill(dir(s));
    assert.deepEqual(checkSkill(skill, dir(s)), [], s);
    assert.ok(skill.lines <= 120, `${s} is ${skill.lines} lines`);
    const gotchas = skill.body.split('## Gotchas')[1] ?? '';
    assert.ok(gotchas.split('\n').filter((l) => /^- /.test(l)).length >= 3, s);
  }
  assert.equal(readSkill(dir('sound')).description, 'Builds a plugin\'s engine to be real-time safe and sound right. '
    + 'Use when writing or changing DSP, the audio thread, parameters, presets loading, MIDI or tempo handling, '
    + 'researching how a DSP technique or a hardware unit works, or when a plugin glitches, clicks, drops out or uses '
    + 'too much CPU.');
  assert.equal(readSkill(dir('accuracy')).description, 'Proves a plugin matches what it models, in numbers. Use when '
    + 'comparing a plugin to the original hardware or software, measuring a filter or curve, scanning presets for '
    + 'clicks, checking a cleanup changed nothing, ordering missing features, or validating a build before release.');
});

test('every reference page a skill links exists', () => {
  for (const s of SKILLS) {
    for (const [, page] of text(s).matchAll(/reference\/([\w/-]+\.md)/g)) {
      assert.ok(existsSync(join(dir(s), 'reference', page)), `${s}: reference/${page}`);
    }
  }
});

test('the sound skill gives every engine rule', () => {
  const t = readFileSync(join(dir('sound'), 'SKILL.md'), 'utf8') + readFileSync(join(dir('sound'), 'reference/rules.md'), 'utf8');
  for (const rule of ['never waits', 'denormals', 'seqlock', 'one header', 'tuning file', 'seeded', 'clicks',
    'host tempo', 'original\'s way', 'from the audio', 'any source']) {
    assert.ok(t.toLowerCase().includes(rule.toLowerCase()), rule);
  }
});

test('the accuracy skill keeps checks and listening apart', () => {
  const t = text('accuracy');
  assert.ok(t.includes('By ear in the DAW is last'));
  assert.ok(t.includes('"Checks passed"'));
  assert.match(t, /heard/);
});

test('the skills call the kit by the plugin root or the project\'s copy', () => {
  const TOOLS = /\b(add-kit\.mjs|ab\.py|scan\.py|fit\.py|null\.py|census\.py|validate\.mjs|check-tuning\.mjs)\b/g;
  for (const s of SKILLS) {
    for (const p of pages(s)) {
      const lines = readFileSync(p, 'utf8').split('\n');
      lines.forEach((line, i) => {
        for (const m of line.matchAll(TOOLS)) {
          const token = line.slice(0, m.index).split(/[\s`'"(]/).at(-1);
          const ok = token.startsWith('${CLAUDE_PLUGIN_ROOT}/') || /^(\.\/)?(engine|accuracy)\/$/.test(token);
          assert.ok(ok, `${p}:${i + 1}: ${m[1]} is called as "${token}${m[1]}"`);
        }
      });
    }
  }
});

test('the hand-off table sends engine work to sound and proof to accuracy', () => {
  const handoff = readFileSync(join(root, 'skills/studio/reference/handoff.md'), 'utf8');
  assert.match(handoff, /\| The engine: DSP, the audio thread, parameters, MIDI, tempo, CPU, glitches and clicks in the sound \| `sound` \|/);
  assert.match(handoff, /\| Proving it matches the original, measuring, fault scans, null tests, validators \| `accuracy` \|/);
});

test('no em dash in either skill', () => {
  for (const s of SKILLS) for (const p of pages(s)) assert.ok(!readFileSync(p, 'utf8').includes('—'), p);
});

test('the README lists the sound and accuracy skills and their commands', () => {
  const readme = readFileSync(join(root, 'README.md'), 'utf8');
  const section = (name) => readme.split(`\n## ${name}\n`)[1]?.split('\n## ')[0] ?? '';
  const inIt = section('What\'s in it');
  assert.match(inIt, /^- \*\*`sound`\*\*/m);
  assert.match(inIt, /^- \*\*`accuracy`\*\*/m);
  const commands = section('Commands').split('\n').filter((l) => l.startsWith('| `'));
  for (const tool of ['add-kit.mjs', 'ab.py', 'scan.py', 'fit.py', 'null.py', 'census.py', 'validate.mjs']) {
    assert.ok(commands.some((row) => row.split('|')[1].includes(tool)), `no Commands row for ${tool}`);
  }
  const news = section('What\'s new');
  assert.match(news, /engine kit/);
  assert.match(news, /A\/B/);
  const status = readme.match(/\*\*Status:[^\n]*(\n[^\n]+)*/)?.[0] ?? '';
  assert.ok(status && !/sound|accuracy/i.test(status.split(/come|follow/)[1] ?? ''), status);
});

test('the tuning pages say what the check sees: decimal numbers, not whole ones', () => {
  const tuning = readFileSync(join(dir('sound'), 'reference/tuning.md'), 'utf8');
  assert.match(tuning, /decimal number/);
  assert.match(tuning, /whole number/);
  assert.doesNotMatch(readFileSync(join(dir('sound'), 'SKILL.md'), 'utf8'), /the check fails, so add it/);
});
