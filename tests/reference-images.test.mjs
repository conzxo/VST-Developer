// Saving reference images: allowed once the user says yes, never shipped (owner, 2026-12-05).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const page = () => readFileSync(fileURLToPath(new URL('../skills/look/reference/image-sources.md', import.meta.url)),
  'utf8').replace(/\s+/g, ' ');

test('reference images may be saved once the user says yes', () => {
  assert.match(page(), /## Saving reference images/);
  assert.match(page(), /only after the user says yes/i);
});

test('saved reference images never ship', () => {
  assert.match(page(), /never ship/i);
  assert.match(page(), /git-ignored/i, 'they go in a folder kept out of git');
});

test('the page quotes the owner', () => {
  assert.match(page(), /just don't ever ship reference images/i);
});
