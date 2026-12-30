// Static server for hosts that run a Node process (r2up). Vercel serves the files itself and ignores this one.
import { createServer } from 'node:http';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const files = {
  '/': ['index.html', 'text/html; charset=utf-8'],
  '/style.css': ['style.css', 'text/css; charset=utf-8'],
  '/app.js': ['app.js', 'text/javascript; charset=utf-8'],
};

const pages = new Map(Object.entries(files).map(([path, [name, type]]) => {
  const body = readFileSync(new URL(name, import.meta.url));
  const etag = `"${createHash('sha256').update(body).digest('base64url').slice(0, 16)}"`;
  return [path, { body, type, etag }];
}));

createServer((req, res) => {
  const path = req.url.split('?')[0];
  if (path === '/healthz') return res.end('ok');
  if (req.method !== 'GET' && req.method !== 'HEAD') return res.writeHead(405, { allow: 'GET, HEAD' }).end();
  const page = pages.get(path === '/index.html' ? '/' : path);
  if (!page) return res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }).end('Not found');
  const headers = { 'content-type': page.type, etag: page.etag, 'cache-control': 'no-cache', 'x-content-type-options': 'nosniff' };
  if (req.headers['if-none-match'] === page.etag) return res.writeHead(304, headers).end();
  res.writeHead(200, { ...headers, 'content-length': page.body.length });
  res.end(req.method === 'HEAD' ? undefined : page.body);
}).listen(process.env.PORT || 8080, '0.0.0.0');
