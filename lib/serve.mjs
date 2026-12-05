// The look preview's server: the user's look/ folder at http://127.0.0.1:<port>/, on this machine only. It serves the
// kinds of file the viewer reads, byte for byte and never cached (the model and studio files are rebuilt while the page
// is open), nothing that resolves outside the folder, and saves the page's close-ups and photos under shots/.
import { createServer } from 'node:http';
import { createReadStream, statSync, realpathSync, mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { resolve, join, extname, sep } from 'node:path';

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json', '.glb': 'model/gltf-binary', '.hdr': 'image/vnd.radiance', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.webp': 'image/webp', '.css': 'text/css; charset=utf-8',
  '.h': 'text/plain; charset=utf-8',   // ViewConstants.h, the numbers the page and the plugin share
};
const SHOT = /^[\w-][\w.-]*\.png$/;
const MAX_SHOT = 64 * 1024 * 1024;

export function serveLook(root, { port = 8765 } = {}) {
  const base = realpathSync(resolve(root));
  const inside = (p) => p === base || p.startsWith(base + sep);
  const say = (res, status, text, headers = {}) => {
    res.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8', ...headers });
    res.end(text);
  };

  const server = createServer((req, res) => {
    const [rawPath, query = ''] = req.url.split('?');
    let path;
    try { path = decodeURIComponent(rawPath); } catch { return say(res, 400, 'Bad address.'); }

    if (req.method === 'POST' && path === '/shots') {
      const name = new URLSearchParams(query).get('name') ?? '';
      if (!SHOT.test(name)) return say(res, 400, 'A shot needs a plain file name ending in .png.');
      const chunks = [];
      let size = 0;
      req.on('data', (c) => { size += c.length; if (size > MAX_SHOT) req.destroy(); else chunks.push(c); });
      req.on('end', () => {
        mkdirSync(join(base, 'shots'), { recursive: true });
        writeFileSync(join(base, 'shots', name), Buffer.concat(chunks));
        say(res, 201, `shots/${name}`);
      });
      return;
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') return say(res, 405, 'Only GET, HEAD and POST /shots.');

    let file = resolve(base, '.' + path);
    if (!inside(file)) return say(res, 403, 'Outside the look folder.');
    if (!existsSync(file)) return say(res, 404, 'Not found.');
    file = realpathSync(file);
    if (!inside(file)) return say(res, 403, 'Outside the look folder.');
    let stat = statSync(file);
    if (stat.isDirectory()) {
      if (!rawPath.endsWith('/')) return say(res, 301, '', { Location: rawPath + '/' + (query ? '?' + query : '') });
      file = join(file, 'index.html');
      if (!existsSync(file)) return say(res, 404, 'No index.html here.');
      stat = statSync(file);
    }
    const type = TYPES[extname(file).toLowerCase()];
    if (!type) return say(res, 403, 'The preview serves only the files the viewer reads.');
    res.writeHead(200, { 'Content-Type': type, 'Content-Length': stat.size, 'Cache-Control': 'no-store',
                         'Last-Modified': stat.mtime.toUTCString() });
    if (req.method === 'HEAD') return res.end();
    createReadStream(file).pipe(res);
  });
  server.listen(port, '127.0.0.1');
  return server;
}
