// 글리 홈페이지 정적 서버 (외부 패키지 없음)
import http from 'node:http';
import { createReadStream, statSync } from 'node:fs';
import { extname, join, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = join(fileURLToPath(new URL('.', import.meta.url)), 'site');
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.webp': 'image/webp', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8' };
http.createServer((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return res.writeHead(405).end();
  let path;
  try { path = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch { return res.writeHead(400).end(); }
  if (path === '/') path = '/index.html';
  const file = join(ROOT, path);
  let ok = false;
  try { ok = file.startsWith(ROOT + sep) && statSync(file).isFile(); } catch { /* 없음 */ }
  if (!ok) return res.writeHead(404, { 'Content-Type': TYPES['.html'] }).end('<!doctype html><meta charset="utf-8"><title>없는 페이지</title><p>없는 페이지입니다. <a href="/">글리 홈으로</a></p>');
  res.writeHead(200, { 'Content-Type': TYPES[extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff' });
  if (req.method === 'HEAD') return res.end();
  createReadStream(file).pipe(res);
}).listen(Number(process.env.PORT) || 8080);
