// Tiny dependency-free development server for offline use.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const root = process.cwd();
const types = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8', '.svg':'image/svg+xml' };
createServer(async (request, response) => {
  try {
    const url = new URL(request.url, 'http://localhost');
    const target = join(root, url.pathname === '/' ? 'index.html' : url.pathname);
    if (!normalize(target).startsWith(root)) throw new Error('Unsafe path');
    const content = await readFile(target);
    response.writeHead(200, { 'Content-Type': types[extname(target)] || 'application/octet-stream' });
    response.end(request.method === 'HEAD' ? undefined : content);
  } catch {
    if (!response.headersSent) response.writeHead(404, { 'Content-Type':'text/plain' });
    response.end(request.method === 'HEAD' ? undefined : 'Not found');
  }
}).listen(4173, '0.0.0.0', () => console.log('Sushiro is rolling at http://127.0.0.1:4173'));
