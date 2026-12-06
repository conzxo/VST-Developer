// The user's style profile (look, feel, vibe), one file kept across all their projects, outside any project.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createProfile, addEntry, readProfile } from '../lib/style-profile.mjs';

const cli = fileURLToPath(new URL('../bin/style-profile.mjs', import.meta.url));
const home = () => { const h = join(mkdtempSync(join(tmpdir(), 'profile-')), 'with space'); mkdirSync(h); return h; };
const run = (h, args) => spawnSync(process.execPath, [cli, ...args], { encoding: 'utf8', env: { ...process.env, HOME: h } });

test('create makes the seven sections once: true, then false', () => {
  const file = join(home(), 'deep', 'style-profile.md');
  assert.equal(createProfile(file, { date: '2026-12-04' }), true);
  const text = readFileSync(file, 'utf8');
  for (const s of ['## Look', '## Feel', '## Vibe', '## Liked references', '## Rejected references', '## Kept for later',
                   '## Replaced']) {
    assert.ok(text.includes(s), s);
  }
  assert.equal(createProfile(file, { date: '2026-12-05' }), false);
  assert.equal(readFileSync(file, 'utf8'), text);
  assert.deepEqual(readProfile(file), { look: [], feel: [], vibe: [], liked: [], rejected: [], kept: [], replaced: [] });
});

test('a later entry on the same section and topic replaces the earlier, which moves to Replaced with the date', () => {
  const file = join(home(), 'style-profile.md');
  createProfile(file, { date: '2026-12-04' });
  addEntry(file, { section: 'look', topic: 'metal', text: 'brushed aluminum', quote: 'I like brushed', date: '2026-12-04' });
  addEntry(file, { section: 'look', topic: 'paint', text: 'cream enamel', quote: 'cream please', date: '2026-12-04' });
  addEntry(file, { section: 'feel', topic: 'metal', text: 'heavy knobs', quote: 'heavy', date: '2026-12-04' });
  addEntry(file, { section: 'look', topic: 'metal', text: 'satin steel', quote: 'not brushed, satin', date: '2026-12-06' });
  const p = readProfile(file);
  assert.deepEqual(p.look.map((e) => [e.topic, e.text]), [['paint', 'cream enamel'], ['metal', 'satin steel']]);
  assert.deepEqual(p.feel.map((e) => e.text), ['heavy knobs'], 'another section keeps its own topic');
  assert.equal(p.replaced.length, 1);
  assert.deepEqual(p.replaced[0], { section: 'look', topic: 'metal', text: 'brushed aluminum', quote: 'I like brushed',
                                    date: '2026-12-04', replaced: '2026-12-06' });
  const text = readFileSync(file, 'utf8');
  const replaced = text.slice(text.indexOf('## Replaced'));
  assert.ok(replaced.includes('brushed aluminum'));
  assert.ok(replaced.includes('replaced on 2026-12-06'));
});

test('a quote with |, #, a newline and a URL round-trips unchanged, and so does a source', () => {
  const file = join(home(), 'style-profile.md');
  createProfile(file, { date: '2026-12-04' });
  const quote = 'the | one on the left\n## not a heading # really\nsee https://example.com/a?b=1#c';
  const source = 'https://shop.example.com/unit?id=4&x=|';
  addEntry(file, { section: 'liked', topic: 'https://img.example.com/4.jpg', text: 'the cream knobs', quote,
                   date: '2026-12-04', source });
  addEntry(file, { section: 'vibe', topic: 'overall', text: 'a "warm" room', quote: '- warm\n- dusty', date: '2026-12-04' });
  const p = readProfile(file);
  assert.deepEqual(p.liked, [{ topic: 'https://img.example.com/4.jpg', text: 'the cream knobs', quote,
                               date: '2026-12-04', source }]);
  assert.equal(p.vibe[0].quote, '- warm\n- dusty');
  assert.equal(p.vibe[0].text, 'a "warm" room');
  assert.deepEqual(p.look, []);
});

test('a liked option kept for later goes in its own section, also in a profile made before that section', () => {
  const file = join(home(), 'style-profile.md');
  createProfile(file, { date: '2026-12-04' });
  writeFileSync(file, readFileSync(file, 'utf8').replace('## Kept for later\n\n', ''));      // an older profile
  assert.ok(!readFileSync(file, 'utf8').includes('## Kept for later'));
  addEntry(file, { section: 'kept', topic: 'thin metal cheeks', text: 'satin aluminum plates 2.5 mm, roughness 0.5',
                   quote: 'looks really good but maybe not for the pedal', date: '2026-12-06' });
  const p = readProfile(file);
  assert.deepEqual(p.kept.map((e) => [e.topic, e.quote]), [['thin metal cheeks',
                                                              'looks really good but maybe not for the pedal']]);
  const text = readFileSync(file, 'utf8');
  assert.ok(text.indexOf('## Kept for later') < text.indexOf('## Replaced'));
});

test('an unknown section is refused', () => {
  const file = join(home(), 'style-profile.md');
  createProfile(file, { date: '2026-12-04' });
  assert.throws(() => addEntry(file, { section: 'sound', topic: 't', text: 'x', quote: 'y', date: '2026-12-04' }));
});

test('the command asks first: create without --yes exits 1 and writes nothing', () => {
  const h = home();
  const r = run(h, ['create']);
  assert.equal(r.status, 1);
  assert.match(r.stdout + r.stderr, /Ask the user first: the profile lives outside the project\./);
  assert.deepEqual(readdirSync(h), []);
});

test('the command creates the profile in the home folder, adds to it and shows it, and writes only that file', () => {
  const h = home();
  const file = join(h, '.claude', 'vst-development', 'style-profile.md');
  const made = run(h, ['create', '--yes']);
  assert.equal(made.status, 0, made.stderr);
  assert.ok(existsSync(file));
  assert.ok(made.stdout.includes(file));
  assert.equal(run(h, ['create', '--yes']).status, 0, 'a second create leaves it as it is');
  const add = run(h, ['add', '--section', 'look', '--topic', 'metal', '--text', 'satin steel',
                      '--quote', 'satin, | not # brushed', '--source', 'https://example.com/x']);
  assert.equal(add.status, 0, add.stderr);
  assert.deepEqual(readProfile(file).look.map((e) => [e.text, e.quote, e.source]),
                   [['satin steel', 'satin, | not # brushed', 'https://example.com/x']]);
  const show = run(h, ['show']);
  assert.equal(show.status, 0);
  assert.ok(show.stdout.includes('satin steel'));
  assert.deepEqual(readdirSync(h), ['.claude']);
  assert.deepEqual(readdirSync(join(h, '.claude', 'vst-development')), ['style-profile.md']);

  const other = join(h, 'elsewhere', 'mine.md');
  assert.equal(run(h, ['create', '--yes', '--file', other]).status, 0);
  assert.ok(existsSync(other));
  assert.equal(run(h, ['add', '--file', other, '--section', 'look', '--topic', 'metal']).status, 1, 'text and quote needed');
});
