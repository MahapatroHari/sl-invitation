import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { page, root } from './build.mjs';

const types = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.jpg': 'image/jpeg',
  '.ttf': 'font/ttf',
  '.mp3': 'audio/mpeg',
};
http
  .createServer(async (request, response) => {
    try {
      const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
      const filename = path.resolve(root, '.' + pathname);
      if (path.relative(root, filename).startsWith('..') || path.isAbsolute(path.relative(root, filename))) {
        response.writeHead(403).end();
        return;
      }
      response.setHeader('Cache-Control', 'no-store');
      response.setHeader(
        'Content-Type',
        types[path.extname(filename)] || 'text/html; charset=utf-8',
      );
      const content =
        pathname === '/' || pathname === '/index.html' ? await page() : await fs.readFile(filename);
      response.end(content);
    } catch (error) {
      response.writeHead(error.code === 'ENOENT' ? 404 : 500).end('Unable to load this resource.');
    }
  })
  .listen(4173, '127.0.0.1', () =>
    console.log('Invitation preview: http://127.0.0.1:4173 — refresh after editing.'),
  );
