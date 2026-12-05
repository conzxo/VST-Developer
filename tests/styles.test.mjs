// Styles made from references: one private file per subject, in a fixed set of sections, every fact marked by where
// it came from, and a cleaned copy shipped only on the user's word.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdtempSync, mkdirSync, existsSync, chmodSync, copyFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { SECTIONS, template, parseHeader, checkStyle, newStyle, listStyles, cleanStyle, promoteStyle, uiDocs }
  from '../lib/styles.mjs';

const good = readFileSync(fileURLToPath(new URL('./fixtures/styles/good.md', import.meta.url)), 'utf8');
const tmp = (p) => { const d = join(mkdtempSync(join(tmpdir(), p)), 'with space'); mkdirSync(d); return d; };
const headings = (t) => t.split('\n').filter((l) => l.startsWith('## ')).map((l) => l.slice(3));
const swap = (t, a, b) => t.replace(a, '\0').replace(b, a).replace('\0', b);
const oneProblem = (t, word) => {
  const p = checkStyle(t);
  assert.equal(p.length, 1, p.join(' | '));
  assert.match(p[0], word);
};

test('the template has the header block and the seven sections in order', () => {
  const t = template({ title: 'Test synth', date: '2026-12-05' });
  assert.ok(t.startsWith('# Style: Test synth\n'), t.slice(0, 40));
  for (const l of ['Made: 2026-12-05', 'Sources:', 'Names:']) assert.ok(t.split('\n').some((x) => x.startsWith(l)), l);
  assert.deepEqual(headings(t), SECTIONS);
  assert.equal(SECTIONS.length, 7);
});

test('check passes a filled style', () => {
  assert.deepEqual(checkStyle(good), []);
});

test('check names each kind of problem', () => {
  oneProblem(good.replace(/## Light\n[\s\S]*?(?=## Layout)/, ''), /Light/);
  oneProblem(swap(good, '## Light', '## Building it'), /out of order/);
  oneProblem(good.replace('Names: Acme, Widget 9', 'Names:'), /Names/);
  oneProblem(good.replace('| | read |', '| | guess |'), /guess/);
  oneProblem(good.replace('in a strict grid', 'in a strict grid at u 0.32'), /coordinates/);
  oneProblem(good.replace('in a strict grid', 'in a strict grid 120 px apart'), /coordinates/);
});

test('the template itself fails check only for the empty Names', () => {
  oneProblem(template({ title: 'Test synth', date: '2026-12-05' }), /Names/);
});

test('parseHeader reads names and sources as lists, an empty Sources as []', () => {
  assert.deepEqual(parseHeader(good), { title: 'Acme Widget 9', made: '2026-12-05', sources: ['https://example.com/a'],
                                        names: ['Acme', 'Widget 9'] });
  assert.deepEqual(parseHeader(good.replace('Sources: https://example.com/a', 'Sources:')).sources, []);
});

test('check passes a style with an empty Sources', () => {
  assert.deepEqual(checkStyle(good.replace('Sources: https://example.com/a', 'Sources:')), []);
});

test('new writes the template once, and refuses again', () => {
  const dir = tmp('styles-');
  const path = newStyle(dir, 'test-synth', { title: 'Test synth', date: '2026-12-05' });
  assert.equal(path, join(dir, 'test-synth.md'));
  assert.equal(readFileSync(path, 'utf8'), template({ title: 'Test synth', date: '2026-12-05' }));
  writeFileSync(path, good);
  assert.throws(() => newStyle(dir, 'test-synth', { title: 'Other', date: '2026-12-06' }), /Already there/);
  assert.equal(readFileSync(path, 'utf8'), good);
});

test('new refuses a bad slug', () => {
  const dir = tmp('styles-');
  for (const bad of ['Test Synth', '../escape', '-x', 'a--b', '']) {
    assert.throws(() => newStyle(dir, bad, { title: 'T', date: '2026-12-05' }), /slug/, bad);
  }
});

test('new makes the library folder only with yes', () => {
  const dir = join(tmp('styles-'), 'library');
  assert.throws(() => newStyle(dir, 'x', { title: 'X', date: '2026-12-05' }), /Ask the user first/);
  assert.equal(existsSync(dir), false);
  newStyle(dir, 'x', { title: 'X', date: '2026-12-05', yes: true });
  assert.ok(existsSync(join(dir, 'x.md')));
});

const shippedUi = () => {
  const ui = tmp('ui-');
  writeFileSync(join(ui, 'README.md'), '# The UI styles\n');
  writeFileSync(join(ui, 'photoreal-plate-method.md'), '# The method\n\nHow.\n');
  writeFileSync(join(ui, 'cream-desktop.md'), '# Cream desktop\n\nA cream desktop box with blue knobs. More words.\n');
  return ui;
};

test('list puts private styles first, marked, with title and first sentence', () => {
  const dir = tmp('styles-');
  writeFileSync(join(dir, 'acme-widget.md'), good);
  assert.deepEqual(listStyles({ dir, ui: shippedUi() }), [
    { slug: 'acme-widget', title: 'Acme Widget 9', private: true,
      summary: 'A small analog poly: a light silver aluminum top with a fine grain, neat rows of small dark knobs, and a short slim-key keyboard.' },
    { slug: 'cream-desktop', title: 'Cream desktop', private: false, summary: 'A cream desktop box with blue knobs.' },
  ]);
});

test('list without a library gives the shipped styles', () => {
  assert.deepEqual(listStyles({ dir: join(tmp('styles-'), 'none'), ui: shippedUi() }).map((s) => s.slug), ['cream-desktop']);
});

const banned = [{ label: 'a banned maker', re: /Bannedco/gi }];
const promote = (text, ui, extra = {}) => promoteStyle(text, { slug: 'silver-poly', title: 'Silver analog poly', ui,
                                                               patterns: banned, ...extra });
// good.md with its names taken out of the prose: only the header still carries them.
const clean = good.replace('# Style: Acme Widget 9', '# Style: Silver poly');

test('clean drops the header and links, keeps the text', () => {
  const c = cleanStyle(good + '\nSee <https://example.com/b> and https://example.com/c too.\n', { title: 'Silver poly' });
  assert.ok(c.startsWith('# Silver poly\n\n## The whole look\n'), c.slice(0, 60));
  for (const gone of ['Made:', 'Sources:', 'Names:', 'http', '](']) assert.ok(!c.includes(gone), gone);
  assert.ok(c.includes('See the maker\'s page for more.'));
  assert.ok(c.includes('| Top panel | Aluminum, coarse blasted, satin |'));
  assert.ok(!/\n\n\n/.test(c), 'no runs of blank lines');
});

test('promote writes the cleaned copy and a README row', () => {
  const ui = shippedUi();
  const path = promote(clean, ui);
  assert.equal(path, join(ui, 'silver-poly.md'));
  assert.equal(readFileSync(path, 'utf8'), cleanStyle(clean, { title: 'Silver analog poly' }));
  const readme = readFileSync(join(ui, 'README.md'), 'utf8');
  assert.match(readme, /\n## Styles from references\n\n\| Style \| What it is \|\n\|---\|---\|\n/);
  assert.ok(readme.includes('| [Silver analog poly](silver-poly.md) | A small analog poly: a light silver aluminum top'));
  const ui2 = shippedUi();
  promote(clean, ui2);
  promoteStyle(clean, { slug: 'second', title: 'Second', ui: ui2, patterns: banned });
  assert.equal(readFileSync(join(ui2, 'README.md'), 'utf8').match(/## Styles from references/g).length, 1);
});

const refuses = (text, ui, word, extra) => {
  const readme = readFileSync(join(ui, 'README.md'), 'utf8');
  assert.throws(() => promote(text, ui, extra), word);
  assert.equal(existsSync(join(ui, 'silver-poly.md')), false, 'nothing written');
  assert.equal(readFileSync(join(ui, 'README.md'), 'utf8'), readme, 'README unchanged');
};

test('promote refuses when a name survives and writes nothing', () => {
  const wrapped = clean.replace('neat rows of small dark knobs', 'neat rows of small\nAcme knobs');
  refuses(wrapped, shippedUi(), /Acme/);
  refuses(clean.replace('neat rows', 'neat Widget\n9 rows'), shippedUi(), /Widget 9/);
});

test('promote refuses a banned-name hit', () => {
  refuses(clean.replace('neat rows', 'neat Bannedco rows'), shippedUi(), /banned/);
});

test('promote refuses a taken slug', () => {
  const ui = shippedUi();
  assert.throws(() => promoteStyle(clean, { slug: 'cream-desktop', title: 'X', ui, patterns: banned }), /taken/);
  assert.equal(readFileSync(join(ui, 'cream-desktop.md'), 'utf8'), '# Cream desktop\n\nA cream desktop box with blue knobs. More words.\n');
});

test('promote refuses a style that fails check', () => {
  refuses(clean.replace('Names: Acme, Widget 9', 'Names:'), shippedUi(), /Names/);
});

test('a name is matched as a whole word', () => {
  refuses(clean.replace('neat rows', "Acme's neat rows"), shippedUi(), /Acme/);
  const ui = shippedUi();
  promote(clean.replace('neat rows', 'Acmeology neat rows'), ui);
  assert.ok(existsSync(join(ui, 'silver-poly.md')));
});

test('a promoted style is listed in the references table, not counted with the photoreal ones', () => {
  const ui = shippedUi();
  writeFileSync(join(ui, 'README.md'), '# The UI styles\n\n| Style |\n|---|\n| [Cream desktop](cream-desktop.md) |\n');
  promote(clean, ui);
  assert.deepEqual(uiDocs(ui), { photoreal: ['cream-desktop.md'], references: ['silver-poly.md'] });
});

const cli = fileURLToPath(new URL('../bin/styles.mjs', import.meta.url));
const run = (home, args) => spawnSync(process.execPath, [cli, ...args], { encoding: 'utf8', env: { ...process.env, HOME: home } });

test('cli new needs --yes the first time', () => {
  const home = tmp('home-');
  const lib = join(home, '.claude', 'vst-development', 'styles');
  const no = run(home, ['new', 'test-synth', '--title', 'Test synth']);
  assert.equal(no.status, 1);
  assert.match(no.stdout, /Ask the user first/);
  assert.equal(existsSync(lib), false);
  const yes = run(home, ['new', 'test-synth', '--title', 'Test synth', '--yes']);
  assert.equal(yes.status, 0, yes.stdout);
  assert.ok(yes.stdout.includes(join(lib, 'test-synth.md')));
});

test('cli check exits 1 and lists problems', () => {
  const dir = tmp('styles-');
  writeFileSync(join(dir, 'bad.md'), good.replace('Names: Acme, Widget 9', 'Names:'));
  writeFileSync(join(dir, 'ok.md'), good);
  const bad = run(tmp('home-'), ['check', 'bad', '--dir', dir]);
  assert.equal(bad.status, 1);
  assert.match(bad.stdout, /Names/);
  const ok = run(tmp('home-'), ['check', 'ok', '--dir', dir]);
  assert.equal(ok.status, 0);
  assert.equal(ok.stdout.trim(), 'ok passes.');
});

test('cli list shows private then shipped', () => {
  const dir = tmp('styles-');
  writeFileSync(join(dir, 'acme-widget.md'), good);
  const r = run(tmp('home-'), ['list', '--dir', dir, '--ui', shippedUi()]);
  assert.equal(r.status, 0);
  const lines = r.stdout.trim().split('\n');
  assert.equal(lines.length, 2);
  assert.match(lines[0], /^acme-widget {2}private {2}Acme Widget 9: A small analog poly/);
  assert.match(lines[1], /^cream-desktop {2}shipped {2}Cream desktop: A cream desktop box/);
});

test('cli promote writes into --ui and prints the path', () => {
  const dir = tmp('styles-');
  writeFileSync(join(dir, 'acme-widget.md'), clean);
  const names = join(tmp('names-'), 'banned.json');
  writeFileSync(names, JSON.stringify({ patterns: [{ label: 'a banned maker', re: 'Bannedco' }] }));
  const ui = shippedUi();
  const r = run(tmp('home-'), ['promote', 'acme-widget', '--as', 'silver-poly', '--title', 'Silver analog poly',
                               '--dir', dir, '--ui', ui, '--names', names]);
  assert.equal(r.status, 0, r.stdout);
  assert.ok(r.stdout.includes(join(ui, 'silver-poly.md')));
  const refused = run(tmp('home-'), ['promote', 'acme-widget', '--as', 'silver-poly', '--title', 'X', '--dir', dir,
                                     '--ui', ui, '--names', names]);
  assert.equal(refused.status, 1);
  assert.match(refused.stdout, /taken/);
});

test('cli with no command prints the usage and exits 2', () => {
  const r = run(tmp('home-'), []);
  assert.equal(r.status, 2);
  assert.match(r.stdout, /usage: node bin\/styles\.mjs/);
});

// Final review fixes: each lets a name, a link or a broken copy into the public plugin.
test('a wrapped or repeated Names line keeps every name', () => {
  const wrapped = good.replace('Names: Acme, Widget 9', 'Names: Widget 9,\n  Acme');
  assert.deepEqual(parseHeader(wrapped).names, ['Widget 9', 'Acme']);
  const twice = good.replace('Names: Acme, Widget 9', 'Names: Widget 9\nNames: Acme');
  assert.deepEqual(parseHeader(twice).names, ['Widget 9', 'Acme']);
  refuses(clean.replace('Names: Acme, Widget 9', 'Names: Widget 9,\n  Acme').replace('neat rows', 'Acme rows'),
          shippedUi(), /Acme/);
});

test('promote refuses a name in the new slug', () => {
  const ui = shippedUi();
  assert.throws(() => promoteStyle(clean, { slug: 'acme-silver', title: 'Silver poly', ui, patterns: banned }), /Acme/);
  assert.equal(existsSync(join(ui, 'acme-silver.md')), false);
});

test('no link reaches the copy: cleaned away, or promote refuses', () => {
  const tries = ['see www.example.com/x for more', '\n[1]: www.example.org/page\n', '<!-- src: example.org/x -->',
    '<a href="https://example.com/a">front</a>', '![front](https://cdn.example.com/p.jpg)',
    '[front](https://example.com/wiki/X_(synth))', 'shop at example.com today'];
  for (const t of tries) {
    const ui = shippedUi();
    const text = clean.replace('neat rows', `neat rows ${t}`);
    let path = null;
    try { path = promote(text, ui); } catch { /* refused: fine */ }
    if (path) {
      const c = readFileSync(path, 'utf8');
      for (const bad of ['://', 'www.', '](', 'href', '<!--', 'example.']) assert.ok(!c.includes(bad), `${t}: ${bad} shipped`);
    }
  }
  assert.throws(() => promote(clean, shippedUi(), { title: 'Silver https://example.com/x' }), /link/);
});

test('a plural of a name is still the name', () => {
  refuses(clean.replace('neat rows', 'like other Acmes, neat rows'), shippedUi(), /Acme/);
});

test('promote refuses an em dash, and a title that would break the index', () => {
  refuses(clean.replace('neat rows', 'neat rows \u2014 tidy'), shippedUi(), /em dash/);
  for (const title of ['Silver | poly', 'Silver [poly]', 'Silver\n## Light']) {
    refuses(clean, shippedUi(), /title/, { title });
  }
});

// The review's minor findings, fixed on the owner's word ("do the 7 minor fixes").
test('a name written with a decomposed accent is still the name', () => {
  const nfc = clean.replace('Names: Acme, Widget 9', 'Names: Caf\u00e9');
  refuses(nfc.replace('neat rows', 'Cafe\u0301 rows'), shippedUi(), /Caf/);
});

test('the README row goes at the end of the references table, and a later section is not counted', () => {
  const ui = shippedUi();
  writeFileSync(join(ui, 'README.md'), '# The UI styles\n\n| Style |\n|---|\n| [Cream desktop](cream-desktop.md) |\n\n'
    + '## Styles from references\n\n| Style | What it is |\n|---|---|\n\n## Later\n\nSee [the method](photoreal-plate-method.md) and [other](other.md).\n');
  writeFileSync(join(ui, 'other.md'), '# Other\n\nA photoreal doc.\n');
  promote(clean, ui);
  const readme = readFileSync(join(ui, 'README.md'), 'utf8');
  assert.ok(readme.indexOf('[Silver analog poly](silver-poly.md)') < readme.indexOf('## Later'), readme);
  assert.deepEqual(uiDocs(ui), { photoreal: ['cream-desktop.md', 'other.md'], references: ['silver-poly.md'] });
});

test('a README that cannot be written leaves no copy behind', { skip: process.getuid?.() === 0 }, () => {
  const ui = shippedUi();
  chmodSync(join(ui, 'README.md'), 0o444);
  try {
    assert.throws(() => promote(clean, ui));
    assert.equal(existsSync(join(ui, 'silver-poly.md')), false);
  } finally {
    chmodSync(join(ui, 'README.md'), 0o644);
  }
});

test('a style saved with Windows line endings reads the same', () => {
  const crlf = good.replace(/\n/g, '\r\n');
  assert.deepEqual(checkStyle(crlf), []);
  assert.deepEqual(parseHeader(crlf), parseHeader(good));
  assert.ok(!cleanStyle(crlf, { title: 'T' }).includes('\r'));
});

test('cli new dates a style by the local day, not UTC', () => {
  for (const tz of ['Etc/GMT-14', 'Etc/GMT+12']) {
    const home = tmp('home-');
    const r = spawnSync(process.execPath, [cli, 'new', 'x', '--title', 'X', '--yes'],
      { encoding: 'utf8', env: { ...process.env, HOME: home, TZ: tz } });
    assert.equal(r.status, 0, r.stdout);
    const made = readFileSync(join(home, '.claude', 'vst-development', 'styles', 'x.md'), 'utf8').match(/^Made: (.*)$/m)[1];
    assert.equal(made, new Date().toLocaleDateString('en-CA', { timeZone: tz }), tz);
  }
});

test('cli check and promote refuse a slug that is not one', () => {
  const dir = tmp('styles-');
  for (const args of [['check', '../x'], ['promote', '../x', '--as', 'y', '--title', 'Y']]) {
    const r = run(tmp('home-'), [...args, '--dir', dir]);
    assert.equal(r.status, 1, args.join(' '));
    assert.match(r.stdout, /slug/);
  }
});

test('an installed copy will not promote into its own plugin cache', () => {
  const root = join(tmp('home-'), '.claude', 'plugins', 'cache', 'vst-developer', '1.0.0');
  for (const f of ['bin/styles.mjs', 'lib/styles.mjs', 'lib/names.mjs']) {
    mkdirSync(join(root, f, '..'), { recursive: true });
    copyFileSync(fileURLToPath(new URL(`../${f}`, import.meta.url)), join(root, f));
  }
  const dir = tmp('styles-');
  writeFileSync(join(dir, 'acme-widget.md'), clean);
  const r = spawnSync(process.execPath, [join(root, 'bin/styles.mjs'), 'promote', 'acme-widget', '--as', 'silver-poly',
    '--title', 'Silver analog poly', '--dir', dir], { encoding: 'utf8' });
  assert.equal(r.status, 1, r.stdout);
  assert.match(r.stdout, /--ui/);
  assert.equal(existsSync(join(root, 'skills')), false);
});
