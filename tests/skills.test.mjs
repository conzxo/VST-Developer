import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readSkill, checkSkill } from '../lib/skills.mjs';

const GOOD = `---
name: demo
description: "Does a thing. Use when the user wants the thing."
allowed_tools:
  - Read
  - Write
---

# Demo

See reference/notes.md for more.

## Gotchas

- **One.** a
- **Two.** b
- **Three.** c
`;

const skill = (text, refs = ['notes.md']) => {
  const dir = join(mkdtempSync(join(tmpdir(), 'skill-')), 'with space');
  mkdirSync(join(dir, 'reference'), { recursive: true });
  writeFileSync(join(dir, 'SKILL.md'), text);
  for (const r of refs) writeFileSync(join(dir, 'reference', r), 'x\n');
  return dir;
};
const problems = (text, refs) => { const d = skill(text, refs); return checkSkill(readSkill(d), d); };

test('reads frontmatter fields and the tools list', () => {
  const s = readSkill(skill(GOOD));
  assert.equal(s.name, 'demo');
  assert.equal(s.description, 'Does a thing. Use when the user wants the thing.');
  assert.deepEqual(s.allowedTools, ['Read', 'Write']);
  assert.match(s.body, /## Gotchas/);
  assert.equal(s.lines, GOOD.split('\n').length - 1);
});

test('a good skill has no problems', () => assert.deepEqual(problems(GOOD), []));

test('a missing field is a problem', () => {
  assert.ok(problems(GOOD.replace(/allowed_tools:\n  - Read\n  - Write\n/, '')).some((p) => /allowed_tools/.test(p)));
  assert.ok(problems(GOOD.replace('name: demo\n', '')).some((p) => /name/.test(p)));
});

test('a description without "Use when" is a problem', () => {
  assert.ok(problems(GOOD.replace(' Use when the user wants the thing.', '')).some((p) => /Use when/.test(p)));
});

test('over 120 lines is a problem', () => {
  assert.ok(problems(GOOD + 'filler\n'.repeat(120)).some((p) => /120/.test(p)));
});

test('no Gotchas, or fewer than 3 bullets, is a problem', () => {
  assert.ok(problems(GOOD.replace('## Gotchas', '## Notes')).some((p) => /Gotchas/.test(p)));
  assert.ok(problems(GOOD.replace('- **Three.** c\n', '')).some((p) => /Gotchas/.test(p)));
});

test('a reference file named in the body that does not exist is a problem', () => {
  assert.ok(problems(GOOD, []).some((p) => /reference\/notes\.md/.test(p)));
});

test('a reference file in a subfolder that does not exist is a problem', () => {
  const text = GOOD.replace('reference/notes.md', 'reference/notes.md and reference/deep/page.md');
  assert.ok(problems(text).some((p) => /reference\/deep\/page\.md/.test(p)));
});

const skillsDir = fileURLToPath(new URL('../skills', import.meta.url));
test("every shipped skill passes the shape check", () => {
  if (!existsSync(skillsDir)) return;
  for (const name of readdirSync(skillsDir).filter((n) => statSync(join(skillsDir, n)).isDirectory())) {
    const dir = join(skillsDir, name);
    assert.deepEqual(checkSkill(readSkill(dir), dir), [], name);
  }
});
