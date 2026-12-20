// RT Planner Local - zero-dependency static server with SPA fallback.
//
// Usage:
//   node server.js [port] [--open]   run in this window (default preferred port 8123)
//   node server.js --stop            stop the server recorded in .rtplanner-server.json
//
// 8123 is only a preference. Windows can reserve low ports such as 8123 for
// Hyper-V/WinNAT, so if the default port cannot be bound the server falls back
// to an operating-system assigned port and prints the real URL.
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { spawn } = require('child_process');

const root = __dirname;
const host = '127.0.0.1';
const DEFAULT_PORT = 8123;
const STATE_FILE = path.join(root, '.rtplanner-server.json');
const TOKEN = crypto.randomBytes(16).toString('hex');

const args = process.argv.slice(2);
let explicitPort = null;
let openBrowser = false;
let stopMode = false;
for (const arg of args) {
  if (arg === '--open') openBrowser = true;
  else if (arg === '--no-open') openBrowser = false;
  else if (arg === '--stop') stopMode = true;
  else if (/^\d+$/.test(arg)) explicitPort = Number(arg);
  else if (/^--port=\d+$/.test(arg)) explicitPort = Number(arg.slice(7));
  else {
    console.error('Unknown argument: ' + arg);
    console.error('Usage: node server.js [port] [--open]  |  node server.js --stop');
    process.exit(2);
  }
}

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

function openUrl(url) {
  if (process.env.RT_PLANNER_NO_BROWSER === '1') return;
  try {
    let child;
    if (process.platform === 'win32') {
      child = spawn(process.env.ComSpec || 'cmd.exe', ['/d', '/c', 'start', '', url], {
        detached: true, stdio: 'ignore', windowsHide: true
      });
    } else if (process.platform === 'darwin') {
      child = spawn('open', [url], { detached: true, stdio: 'ignore' });
    } else {
      child = spawn('xdg-open', [url], { detached: true, stdio: 'ignore' });
    }
    child.on('error', () => console.error('Could not open the browser. Open ' + url + ' manually.'));
    child.unref();
  } catch (err) {
    console.error('Could not open the browser: ' + err.message + '\nOpen ' + url + ' manually.');
  }
}

function readState() {
  try { return JSON.parse(fs.readFileSync(STATE_FILE, 'utf8')); } catch (e) { return null; }
}

function removeStateIf(pid) {
  const s = readState();
  if (s && (pid === undefined || s.pid === pid)) {
    try { fs.unlinkSync(STATE_FILE); } catch (e) { /* already gone */ }
  }
}

function pidAlive(pid) {
  if (!Number.isInteger(pid) || pid <= 0) return false;
  try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; }
}

function probe(port, timeoutMs = 1000) {
  return new Promise((resolve) => {
    let done = false;
    const finish = (value) => { if (!done) { done = true; resolve(value); } };
    const req = http.get({ host, port, path: '/__rtplanner/health', timeout: timeoutMs }, (res) => {
      let body = '';
      res.setEncoding('utf8');
      res.on('data', (chunk) => { body += chunk; if (body.length > 4096) req.destroy(); });
      res.on('end', () => {
        try {
          const j = JSON.parse(body);
          finish(j && j.app === 'rt-planner' ? j : null);
        } catch (e) { finish(null); }
      });
    });
    req.on('timeout', () => { req.destroy(); finish(null); });
    req.on('error', () => finish(null));
  });
}

function createServer(port) {
  const server = http.createServer((req, res) => {
    let urlPath;
    try {
      urlPath = decodeURIComponent(req.url.split('?')[0]);
    } catch (e) {
      return send(res, 400, 'text/plain; charset=utf-8', 'bad request');
    }
    if (urlPath === '/__rtplanner/health') {
      return send(res, 200, 'application/json; charset=utf-8', JSON.stringify({
        app: 'rt-planner', pid: process.pid, port: server.address() && server.address().port
      }));
    }
    if (urlPath === '/__rtplanner/shutdown') {
      if (req.method !== 'POST' || req.headers['x-rtplanner-token'] !== TOKEN) {
        return send(res, 403, 'application/json; charset=utf-8', '{"error":"forbidden"}');
      }
      send(res, 200, 'application/json; charset=utf-8', '{"stopping":true}');
      setImmediate(() => {
        removeStateIf(process.pid);
        server.close();
        process.exit(0);
      });
      return;
    }
    if (urlPath.endsWith('/')) urlPath += 'index.html';

    const target = path.resolve(root, '.' + path.posix.normalize(urlPath));
    if (target !== root && !target.startsWith(root + path.sep)) {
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
  return server;
}

function stopServer() {
  return (async () => {
    const state = readState();
    if (!state || !state.pid || !state.port) {
      console.log('RT Planner Local: no running server is recorded.');
      return 0;
    }
    if (!pidAlive(state.pid)) {
      removeStateIf(state.pid);
      console.log('RT Planner Local: the recorded server is no longer running (stale state removed).');
      return 0;
    }
    const info = await probe(state.port);
    if (!info || info.pid !== state.pid) {
      removeStateIf(state.pid);
      console.log('RT Planner Local: the recorded port is not this planner server; nothing was killed.');
      return 1;
    }
    if (state.token) {
      const stopped = await requestShutdown(state.port, state.token);
      if (stopped) {
        for (let i = 0; i < 20 && pidAlive(state.pid); i++) {
          await new Promise((resolve) => setTimeout(resolve, 100));
        }
        try { fs.unlinkSync(STATE_FILE); } catch (e) { /* already gone */ }
        console.log('Stopped RT Planner Local (PID ' + state.pid + ', port ' + state.port + ').');
        return pidAlive(state.pid) ? 1 : 0;
      }
    }
    try { process.kill(state.pid); } catch (e) {
      if (e.code !== 'ESRCH') {
        console.error('Could not stop RT Planner Local (PID ' + state.pid + '): ' + e.message);
        return 1;
      }
    }
    removeStateIf(state.pid);
    console.log('Stopped RT Planner Local (PID ' + state.pid + ', port ' + state.port + ').');
    return 0;
  })();
}

function requestShutdown(port, token) {
  return new Promise((resolve) => {
    const req = http.request({
      host, port, path: '/__rtplanner/shutdown', method: 'POST', timeout: 1500,
      headers: { 'x-rtplanner-token': token, 'content-length': '0' }
    }, (res) => {
      res.resume();
      res.on('end', () => resolve(res.statusCode === 200));
    });
    req.on('timeout', () => { req.destroy(); resolve(false); });
    req.on('error', () => resolve(false));
    req.end();
  });
}

async function main() {
  if (stopMode) {
    process.exitCode = await stopServer();
    return;
  }

  // Re-use a server that is already running from this directory.
  const existing = readState();
  if (existing && pidAlive(existing.pid)) {
    const info = await probe(existing.port);
    if (info && info.pid === existing.pid) {
      const url = 'http://' + host + ':' + existing.port + '/';
      console.log('RT Planner Local is already running: ' + url);
      if (openBrowser) openUrl(url);
      return;
    }
  }
  removeStateIf();

  const preferred = explicitPort !== null ? explicitPort : DEFAULT_PORT;
  const allowFallback = explicitPort === null;
  let triedFallback = false;
  let currentPort = preferred;

  const server = createServer(currentPort);

  server.on('error', (err) => {
    if (allowFallback && !triedFallback && (err.code === 'EADDRINUSE' || err.code === 'EACCES')) {
      triedFallback = true;
      console.log('Port ' + preferred + ' is unavailable (' + err.code + '). Asking Windows for a free port instead...');
      currentPort = 0;
      server.listen(0, host);
      return;
    }
    if (err.code === 'EADDRINUSE') {
      console.error('Port ' + currentPort + ' is already in use. Is another program using it?');
      console.error('Open the URL you were given earlier, or pass another port: node server.js 8200');
    } else if (err.code === 'EACCES') {
      console.error('Port ' + currentPort + ' is blocked by Windows or needs permission.');
      console.error('Run without a port to pick a free one automatically: node server.js');
    } else {
      console.error(err.message);
    }
    removeStateIf(process.pid);
    process.exit(1);
  });

  server.on('listening', () => {
    const port = server.address().port;
    const url = 'http://' + host + ':' + port + '/';
    try {
      fs.writeFileSync(STATE_FILE, JSON.stringify({ pid: process.pid, port, url, token: TOKEN, startedAt: new Date().toISOString() }));
    } catch (e) { /* state file is only a convenience for reuse/--stop */ }
    console.log('RT Planner Local running: ' + url);
    console.log('Keep this window open. Close it (or press Ctrl+C) to stop the server.');
    if (openBrowser) openUrl(url);
  });

  function shutdown() {
    removeStateIf(process.pid);
    process.exit(0);
  }
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
  process.on('SIGHUP', shutdown);

  server.listen(currentPort, host);
}

main().catch((err) => {
  console.error(err && err.stack || err);
  process.exit(1);
});
