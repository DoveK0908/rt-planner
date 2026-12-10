// RT Planner Local - zero-dependency static server with SPA fallback.
// Usage: node server.js [port]   (default 8123, binds 127.0.0.1 only)
const http = require('http');
const fs = require('fs');
const path = require('path');

const root = __dirname;
const port = Number(process.argv[2] || 8123);
const host = '127.0.0.1';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.map': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.wasm': 'application/wasm'
};

function send(res, status, type, body) {
  res.writeHead(status, {
    'Content-Type': type,
    'Cache-Control': 'no-store',
    'Content-Length': Buffer.byteLength(body)
  });
  res.end(body);
}

const server = http.createServer((req, res) => {
  let urlPath;
  try {
    urlPath = decodeURIComponent(req.url.split('?')[0]);
  } catch (e) {
    return send(res, 400, 'text/plain; charset=utf-8', 'bad request');
  }
  if (urlPath.endsWith('/')) urlPath += 'index.html';

  const target = path.resolve(root, '.' + path.posix.normalize(urlPath));
  if (!target.startsWith(root)) {
    return send(res, 403, 'text/plain; charset=utf-8', 'forbidden');
  }

  fs.stat(target, (err, st) => {
    // Unknown paths fall back to index.html so client-side routes work.
    const file = (!err && st.isFile()) ? target : path.join(root, 'index.html');
    fs.readFile(file, (readErr, buf) => {
      if (readErr) {
        return send(res, 500, 'text/plain; charset=utf-8', 'cannot read ' + file);
      }
      send(res, 200, MIME[path.extname(file).toLowerCase()] || 'application/octet-stream', buf);
    });
  });
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error('Port ' + port + ' is already in use. Is the planner already running?');
    console.error('Open http://' + host + ':' + port + '/ directly, or pass another port: node server.js 8124');
  } else {
    console.error(err.message);
  }
  process.exit(1);
});

server.listen(port, host, () => {
  console.log('RT Planner Local running: http://' + host + ':' + port + '/');
  console.log('Keep this window open. Close it to stop the server.');
});
