#!/usr/bin/env node
// Serves a look/ folder for its viewer, on this machine only: node bin/serve-look.mjs [look folder] [--port N]
import { resolve } from 'node:path';
import { existsSync } from 'node:fs';
import { serveLook } from '../lib/serve.mjs';

const args = process.argv.slice(2);
const at = args.indexOf('--port');
const port = at >= 0 ? Number(args.splice(at, 2)[1]) : 8765;
const root = resolve(args[0] ?? '.');
if (!Number.isInteger(port) || port < 0 || port > 65535) {
  console.error('The port is a whole number from 0 to 65535, like --port 8765.');
  process.exit(2);
}
if (!existsSync(root)) {
  console.error(`The folder ${root} doesn't exist.`);
  process.exit(2);
}
const server = serveLook(root, { port });
server.on('listening', () => {
  const url = `http://127.0.0.1:${server.address().port}/`;
  console.log(`Serving ${root}\nThe viewer: ${url}viewer/\nStop with Ctrl+C.`);
});
server.on('error', (e) => {
  console.error(e.code === 'EADDRINUSE' ? `Port ${port} is taken. Try --port ${port + 1}.` : e.message);
  process.exit(1);
});
