// SPDX-License-Identifier: MIT
// Copyright (c) 2026 conz
// The preview server: loopback only, the right types and bytes, nothing outside its folder.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { request } from 'node:http';
import { mkdtempSync, mkdirSync, writeFileSync, symlinkSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir, networkInterfaces } from 'node:os';
import { join } from 'node:path';
import { serveLook } from '../lib/serve.mjs';

const top = mkdtempSync(join(tmpdir(), 'serve-'));
const root = join(top, 'with space');
mkdirSync(join(root, 'demo'), { recursive: true });
const glb = Buffer.from([0x67, 0x6c, 0x54, 0x46, 2, 0, 0, 0, 0, 0xff, 0x80, 0x0a, 0x0d]);
writeFileSync(join(root, 'demo', 'a model.glb'), glb);
writeFileSync(join(root, 'page.html'), '<!doctype html><title>x</title>');
writeFileSync(join(top, 'secret.txt'), 'outside');
symlinkSync(join(top, 'secret.txt'), join(root, 'link.txt'));

const server = serveLook(root, { port: 0 });
await new Promise((r) => server.once('listening', r));
const { port, address } = server.address();
after(() => server.close());

function get(path, { host = '127.0.0.1', method = 'GET', body } = {}) {
  return new Promise((resolve, reject) => {
    const req = request({ host, port, path, method }, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: Buffer.concat(chunks) }));
    });
    req.on('error', reject);
    req.setTimeout(2000, () => req.destroy(new Error('timeout')));
    req.end(body);
  });
}

test('it listens on 127.0.0.1 only', () => assert.equal(address, '127.0.0.1'));

test('a .glb comes back byte for byte as model/gltf-binary, with a Last-Modified', async () => {
  const r = await get('/demo/a%20model.glb');
  assert.equal(r.status, 200);
  assert.equal(r.headers['content-type'], 'model/gltf-binary');
  assert.ok(r.headers['last-modified']);
  assert.deepEqual(r.body, glb);
});

test('a page comes back as html', async () => {
  const r = await get('/page.html');
  assert.equal(r.status, 200);
  assert.match(r.headers['content-type'], /^text\/html/);
});

test('nothing outside the folder: ../, %2e%2e and a symlink out are 403', async () => {
  for (const p of ['/../secret.txt', '/%2e%2e/secret.txt', '/demo/%2E%2E/%2e%2e/secret.txt', '/link.txt']) {
    const r = await get(p);
    assert.equal(r.status, 403, p);
    assert.ok(!r.body.toString().includes('outside'), p);
  }
});

test('a missing file is 404', async () => assert.equal((await get('/nope.js')).status, 404));

test('a shot posted to /shots is saved under shots/, a bad name is refused', async () => {
  const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0, 1, 2]);
  assert.equal((await get('/shots?name=top-2x.png', { method: 'POST', body: png })).status, 201);
  assert.deepEqual(readFileSync(join(root, 'shots', 'top-2x.png')), png);
  for (const name of ['../x.png', 'a/b.png', 'x.html', '']) {
    assert.equal((await get(`/shots?name=${encodeURIComponent(name)}`, { method: 'POST', body: png })).status, 400, name);
  }
  assert.ok(!existsSync(join(top, 'x.png')));
});

const outside = Object.values(networkInterfaces()).flat().find((i) => i && i.family === 'IPv4' && !i.internal);
test('it is not reachable on a non-loopback address', { skip: !outside && 'no network address on this machine' },
  async () => {
    await assert.rejects(get('/page.html', { host: outside.address }));
  });
