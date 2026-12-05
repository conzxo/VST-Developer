// The `look` skill: its shape, the order its body works in, and the reference pages it stands on.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readSkill, checkSkill } from '../lib/skills.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const dir = join(root, 'skills/look');
const ref = (f) => readFileSync(join(dir, 'reference', f), 'utf8');
const PAGES = ['method.md', 'fix-history.md', 'kit.md', 'instrument.md', 'study-a-reference.md', 'study-examples.md',
               'reference-hunt.md', 'style-profile.md', 'checks.md'];

test('look passes the skill shape check, with the brief\'s trigger', () => {
  const s = readSkill(dir);
  assert.deepEqual(checkSkill(s, dir), []);
  assert.equal(s.name, 'look');
  assert.equal(s.description, 'Use when an audio plugin needs its look: a UI, a 3D or hardware look, knobs and panels, '
    + 'a reference to match, a look the user describes without a picture, a product photo, or a UI that looks wrong or '
    + 'AI-made.');
  for (const p of PAGES) assert.ok(existsSync(join(dir, 'reference', p)), p);
});

test('the body works in order: profile, reference or hunt, kit, checks, report', () => {
  const b = readSkill(dir).body;
  const at = (s) => { const i = b.indexOf(s); assert.ok(i >= 0, `missing ${s}`); return i; };
  const profile = at('reference/style-profile.md');
  const study = at('reference/study-a-reference.md');
  const hunt = at('reference/reference-hunt.md');
  const kit = at('add-look-kit.mjs');
  const checks = at('align.mjs');
  const report = at('"looked at"');
  assert.ok(profile < study && profile < hunt, 'the profile first');
  assert.ok(Math.max(study, hunt) < kit, 'the reference or the hunt before the kit');
  assert.ok(kit < checks && checks < report, 'the kit, then the checks, then the report');
  assert.ok(at('serve-look.mjs') < checks);
  assert.ok(at('ai-tells.mjs') < report);
});

test('the hunt runs in the background and the profile waits for a yes', () => {
  const b = readSkill(dir).body;
  assert.match(b, /background/);
  assert.match(b, /yes/);
});

test('the fix history keeps each fix and the numbers that work', () => {
  const f = ref('fix-history.md');
  for (const w of ['drop shadow', 'clipart', 'almost black', 'occlusion', 'cone', 'blue line', 'sub-pixel']) {
    assert.ok(f.includes(w), w);
  }
  for (const n of ['18°', '0.338', '0.202', '12°', '0.550 W/sr', '24°', '0.5 m', '0.935', '0.10', '16']) {
    assert.ok(f.includes(n), n);
  }
  for (const k of ['kFovYDeg', 'kFill', 'kFillZenith', 'kKeyIntensity', 'kKeySizeDeg', 'kKeyDistanceM', 'kFloorAlbedo',
                   'kBloomStrength']) {
    assert.ok(f.includes(k), k);
    assert.ok(readFileSync(join(root, 'kit/look/ViewConstants.h'), 'utf8').includes(k), `${k} in ViewConstants.h`);
  }
  assert.ok(f.includes('Rejected'), 'what was rejected and why');
});

test('studying a reference has eight steps, and the examples are three', () => {
  const s = ref('study-a-reference.md');
  for (let i = 1; i <= 8; i += 1) assert.match(s, new RegExp(`^${i}\\. `, 'm'), `step ${i}`);
  assert.equal((ref('study-examples.md').match(/^## /gm) ?? []).length, 3);
});

test('the hunt page keeps the sheet\'s size, its rounds and when it stops', () => {
  const h = ref('reference-hunt.md');
  assert.ok(h.includes('8 to 12'));
  assert.ok(h.includes('round-'));
  assert.ok(h.includes('until the user is satisfied'));
  assert.ok(h.includes('contact-sheet.mjs') && h.includes('candidates.json'));
  const p = ref('style-profile.md');
  for (const w of ['Look', 'Feel', 'Vibe', 'Liked references', 'Rejected references', 'gate', 'clean-room']) {
    assert.ok(p.includes(w), w);
  }
});

test('every bin/ or kit/ path the skill names exists', () => {
  const files = ['SKILL.md', ...PAGES.map((p) => `reference/${p}`)];
  const missing = [];
  for (const f of files) {
    const text = readFileSync(join(dir, f), 'utf8');
    for (const m of text.matchAll(/(?<![\w.-]|[\w.-]\/)(?:bin|kit)\/[\w./-]*[\w/]/g)) {
      if (!existsSync(join(root, m[0]))) missing.push(`${f}: ${m[0]}`);
    }
  }
  assert.deepEqual(missing, []);
});

test('the skill\'s pages are plain: no em dashes', () => {
  for (const f of ['SKILL.md', ...readdirSync(join(dir, 'reference'), { recursive: true })
    .filter((p) => p.endsWith('.md')).map((p) => `reference/${p}`)]) {
    assert.ok(!readFileSync(join(dir, f), 'utf8').includes('—'), f);
  }
});

test('studio hands the look to look', () => {
  const handoff = readFileSync(join(root, 'skills/studio/reference/handoff.md'), 'utf8');
  assert.match(handoff, /\|\s*`look`\s*\|/);
  assert.ok(existsSync(join(root, 'skills/look/SKILL.md')));
});
