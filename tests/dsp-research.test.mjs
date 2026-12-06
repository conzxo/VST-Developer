import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readSkill } from '../lib/skills.mjs';

// The sound skill researches each DSP block before writing it, through subagents the user approves, and keeps a
// growing DSP reference whose every page cites its sources and says how to prove the technique in the rig.
const SOUND = fileURLToPath(new URL('../skills/sound', import.meta.url));
const DSP = join(SOUND, 'reference', 'dsp');
const read = (...p) => readFileSync(join(...p), 'utf8');
const section = (text, heading) => {
  const m = text.match(new RegExp(`^## ${heading}\\s*$([\\s\\S]*?)(?=^## |(?![\\s\\S]))`, 'm'));
  return m ? m[1] : null;
};
const bullets = (text) => (text ?? '').split('\n').filter((l) => l.startsWith('- ')).length;
const pages = () => readdirSync(DSP).filter((n) => n.endsWith('.md') && n !== 'README.md').sort();

test('the sound skill may search the web and start subagents', () => {
  const { allowedTools } = readSkill(SOUND);
  for (const t of ['WebSearch', 'WebFetch', 'Agent']) assert.ok(allowedTools.includes(t), t);
});

test('the sound skill researches DSP before writing it, after asking the user', () => {
  const { body } = readSkill(SOUND);
  const step = body.match(/^## \d+\. Research the DSP first\s*$([\s\S]*?)(?=^## )/m);
  assert.ok(step, 'a "Research the DSP first" section');
  assert.match(step[1], /reference\/research\.md/);
  assert.match(step[1], /reference\/dsp\/README\.md/);
  assert.match(step[1], /\bask/i);
  assert.match(step[1], /docs\/03-research\//);
});

test('the research page holds the subagent brief and the research file it returns, section by section', () => {
  const text = read(SOUND, 'reference', 'research.md');
  assert.match(text, /^## The brief\s*$/m);
  const order = ['Question', 'Answer', 'Values', 'Approach', 'Traps', 'How to prove it', 'Sources', 'Open questions'];
  const at = order.map((h) => text.indexOf(`## ${h}`, text.indexOf('## The brief')));
  assert.ok(at.every((i) => i > 0), `every section of the research file: ${order.join(', ')}`);
  assert.deepEqual([...at].sort((a, b) => a - b), at, 'in this order');
  assert.match(text, /primary/i);
  assert.match(text, /one question/i);
});

test('every DSP page cites sources, says how to prove it, and has gotchas', () => {
  assert.ok(pages().length >= 1, 'at least one DSP page');
  for (const p of pages()) {
    const text = read(DSP, p);
    assert.ok(bullets(section(text, 'Sources')) >= 2, `${p}: two or more sources`);
    assert.ok(bullets(section(text, 'How to prove it')) >= 1, `${p}: a proof`);
    assert.match(section(text, 'How to prove it') ?? '', /dB|%|cents|samples/, `${p}: the proof has a number to pass`);
    assert.ok(bullets(section(text, 'Gotchas')) >= 3, `${p}: three or more gotchas`);
    assert.ok(text.replace(/\n$/, '').split('\n').length <= 150, `${p}: 150 lines or fewer`);
  }
});

test('the DSP index lists every page, and every page it links exists', () => {
  const index = read(DSP, 'README.md');
  for (const p of pages()) assert.ok(index.includes(`(${p})`), `the index links ${p}`);
  for (const [, link] of index.matchAll(/\]\(([\w.-]+\.md)\)/g)) assert.ok(existsSync(join(DSP, link)), link);
});

test("a plugin project's folder map names the research folder", () => {
  const map = readFileSync(fileURLToPath(new URL('../templates/project/docs/00-project/FOLDER-MAP.md', import.meta.url)), 'utf8');
  assert.match(map, /docs\/03-research\//);
});

test("the README's newest change is the research step, and the sound skill's line says it researches", () => {
  const readme = readFileSync(fileURLToPath(new URL('../README.md', import.meta.url)), 'utf8');
  const part = (name) => readme.split(`\n## ${name}\n`)[1]?.split('\n## ')[0] ?? '';
  const first = part('What\'s new').split('\n- ')[1] ?? '';
  assert.match(first, /research/i);
  assert.match(first, /subagent|agent/i);
  assert.match(part('What\'s in it').split('\n- **`accuracy`**')[0].split('- **`sound`**')[1] ?? '', /research/i);
});
