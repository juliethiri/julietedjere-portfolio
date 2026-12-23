import console from 'node:console';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import process from 'node:process';
import { URL } from 'node:url';
import { extname, join, resolve, sep } from 'node:path';

const args = process.argv.slice(2);
const value = (name, fallback) => {
  const index = args.indexOf(name);
  return index >= 0 ? args[index + 1] : fallback;
};

const host = value('--host', '127.0.0.1');
const port = Number(value('--port', '4321'));
const root = resolve('dist');
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.webmanifest': 'application/manifest+json',
};

function notFound(response) {
  const page = join(root, '404.html');
  if (existsSync(page)) {
    response.writeHead(404, { 'Content-Type': types['.html'] });
    createReadStream(page).pipe(response);
    return;
  }
  response.writeHead(404);
  response.end('Not found');
}

const server = createServer((request, response) => {
  const url = new URL(request.url ?? '/', `http://${request.headers.host ?? host}`);
  let pathname;
  try {
    pathname = decodeURIComponent(url.pathname);
  } catch {
    notFound(response);
    return;
  }

  let file = resolve(join(root, pathname));
  if ((file !== root && !file.startsWith(root + sep)) || pathname.includes('\0')) {
    notFound(response);
    return;
  }

  if (existsSync(file) && statSync(file).isDirectory()) {
    if (!pathname.endsWith('/')) {
      response.writeHead(301, { Location: `${pathname}/${url.search}` });
      response.end();
      return;
    }
    file = join(file, 'index.html');
  }

  if (!existsSync(file) || !statSync(file).isFile()) {
    notFound(response);
    return;
  }

  response.writeHead(200, {
    'Content-Type': types[extname(file)] ?? 'application/octet-stream',
    'Cache-Control': 'no-cache',
  });
  if (request.method === 'HEAD') {
    response.end();
    return;
  }
  createReadStream(file).pipe(response);
});

server.listen(port, host, () => {
  console.log(`Preview http://${host}:${port}`);
});
