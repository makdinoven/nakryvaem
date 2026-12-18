#!/usr/bin/env node
// «Накрываем!» — сервер голосования за праздничное меню.
// Без зависимостей: нужен только Node.js 18+. Запуск: node server.js
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

// ---------- настройки (переменные окружения) ----------
const env = process.env;
const PORT = +(env.PORT || 8787);
const HOST = env.HOST || '127.0.0.1';
const DATA_DIR = path.resolve(env.DATA_DIR || path.join(__dirname, 'data'));
const CONFIG_DIR = path.resolve(env.CONFIG_DIR || path.join(__dirname, 'config'));
const PUBLIC_DIR = path.join(__dirname, 'public');
const ADMIN_TOKEN = env.ADMIN_TOKEN || '';
const RATE_LIMIT = +(env.RATE_LIMIT || 120); // POST-запросов в минуту с одного IP
const TRUST_PROXY = /^(1|true|yes)$/i.test(env.TRUST_PROXY || '');
const VOTES_FILE = path.join(DATA_DIR, 'votes.json');

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8',
};

// ---------- хранилище: JSON-файл (по умолчанию) или SQLite ----------
// Голоса всегда держатся в памяти; хранилище только сохраняет изменения.
fs.mkdirSync(DATA_DIR, { recursive: true });

function jsonStore() {
  let writing = Promise.resolve();
  let current = {};
  return {
    name: `JSON (${VOTES_FILE})`,
    load() {
      try { return JSON.parse(fs.readFileSync(VOTES_FILE, 'utf8')); } catch (e) {
        if (e.code === 'ENOENT') return {};
        throw new Error(`Не удалось прочитать ${VOTES_FILE}: ${e.message}`);
      }
    },
    // файл перезаписывается целиком атомарно (через .tmp и rename)
    write(all) {
      current = all;
      const snapshot = JSON.stringify(current, null, 1);
      writing = writing.then(() => new Promise(res => {
        const tmp = VOTES_FILE + '.tmp';
        fs.writeFile(tmp, snapshot, err => {
          if (err) { console.error(err); return res(); }
          fs.rename(tmp, VOTES_FILE, e => { if (e) console.error(e); res(); });
        });
      }));
      return writing;
    },
    put(id, rec, all) { return this.write(all); },
    del(id, all) { return this.write(all); },
    clear() { return this.write({}); },
    flush() { return writing; },
  };
}

function sqliteStore() {
  let DatabaseSync;
  // node:sqlite встроен в Node.js 22.5+; прячем предупреждение «experimental» только для него
  const emit = process.emitWarning;
  process.emitWarning = (w, ...a) => (String(w?.message ?? w).includes('SQLite') ? undefined : emit.call(process, w, ...a));
  try { ({ DatabaseSync } = require('node:sqlite')); } catch {
    throw new Error(`STORAGE=sqlite требует Node.js 22.5 или новее (сейчас ${process.version}). Обновите Node или уберите STORAGE=sqlite.`);
  } finally { process.emitWarning = emit; }
  const file = path.join(DATA_DIR, 'votes.db');
  const db = new DatabaseSync(file);
  db.exec(`PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS voters (id TEXT PRIMARY KEY, data TEXT NOT NULL, updated INTEGER NOT NULL);`);
  const upsert = db.prepare('INSERT INTO voters (id, data, updated) VALUES (?, ?, ?) ON CONFLICT(id) DO UPDATE SET data = excluded.data, updated = excluded.updated');
  const remove = db.prepare('DELETE FROM voters WHERE id = ?');
  return {
    name: `SQLite (${file})`,
    load() {
      const count = db.prepare('SELECT COUNT(*) AS n FROM voters').get().n;
      // переезд с JSON: если база пустая, а votes.json есть — переносим голоса
      if (!count && fs.existsSync(VOTES_FILE)) {
        const old = JSON.parse(fs.readFileSync(VOTES_FILE, 'utf8'));
        db.exec('BEGIN');
        for (const [id, rec] of Object.entries(old)) upsert.run(id, JSON.stringify(rec), rec.t || Date.now());
        db.exec('COMMIT');
        fs.renameSync(VOTES_FILE, VOTES_FILE + '.migrated');
        console.log(`Перенесено ${Object.keys(old).length} голосов из votes.json в SQLite (старый файл: votes.json.migrated)`);
      }
      const all = {};
      for (const r of db.prepare('SELECT id, data FROM voters').all()) {
        try { all[r.id] = JSON.parse(r.data); } catch { console.error('Пропущена битая запись', r.id); }
      }
      return all;
    },
    put(id, rec) { upsert.run(id, JSON.stringify(rec), rec.t || Date.now()); return Promise.resolve(); },
    del(id) { remove.run(id); return Promise.resolve(); },
    clear() { db.exec('DELETE FROM voters'); return Promise.resolve(); },
    flush() { try { db.close(); } catch {} return Promise.resolve(); },
  };
}

const STORAGE = (env.STORAGE || 'json').toLowerCase();
if (!['json', 'sqlite'].includes(STORAGE)) { console.error(`Неизвестное хранилище STORAGE=${env.STORAGE}: допустимо json или sqlite`); process.exit(1); }
let store, votes;
try { store = STORAGE === 'sqlite' ? sqliteStore() : jsonStore(); votes = store.load(); }
catch (e) { console.error(e.message); process.exit(1); }

const str = (v, n) => (typeof v === 'string' ? v.slice(0, n) : '');
function clean(b) {
  const picks = {};
  let total = 0;
  for (const [cat, ids] of Object.entries(b.picks || {})) {
    if (!/^[a-z0-9_-]{1,30}$/i.test(cat) || !Array.isArray(ids)) continue;
    picks[cat] = ids.filter(x => typeof x === 'string' && /^[\w~-]{1,60}$/.test(x)).slice(0, 20);
    total += picks[cat].length;
  }
  if (total > 200) throw new Error('too many');
  const vars = {};
  for (const [id, i] of Object.entries(b.vars || {})) if (/^[\w-]{1,60}$/.test(id) && Number.isInteger(i) && i >= 0 && i < 50) vars[id] = i;
  const custom = (Array.isArray(b.custom) ? b.custom : []).slice(0, 20).map(x => ({
    n: Number.isInteger(x?.n) ? x.n : 0, cat: str(x?.cat, 30), t: str(x?.t, 80), d: str(x?.d, 160), sub: str(x?.sub, 30),
  })).filter(x => x.t);
  return { name: str(b.name, 40).trim() || 'Гость', picks, vars, custom, sent: b.sent === true, t: Date.now() };
}

// ---------- защита от флуда ----------
const hits = new Map();
setInterval(() => hits.clear(), 60_000).unref();
function clientIp(req) {
  if (TRUST_PROXY) {
    const h = req.headers['cf-connecting-ip'] || String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
    if (h) return h;
  }
  return req.socket.remoteAddress || '?';
}
function limited(req) {
  const ip = clientIp(req), n = (hits.get(ip) || 0) + 1;
  hits.set(ip, n);
  return n > RATE_LIMIT;
}

// ---------- ответы ----------
const SECURITY = { 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'same-origin', 'X-Frame-Options': 'SAMEORIGIN' };
function send(res, code, body, type = 'application/json; charset=utf-8', extra = {}) {
  res.writeHead(code, { 'Content-Type': type, 'Cache-Control': 'no-store', ...SECURITY, ...extra });
  res.end(typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body));
}
function readBody(req, limit = 65536) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', c => { body += c; if (body.length > limit) { reject(new Error('too large')); req.destroy(); } });
    req.on('end', () => resolve(body));
    req.on('error', reject);
  });
}
function isAdmin(req) {
  if (!ADMIN_TOKEN) return false;
  const got = Buffer.from(String(req.headers.authorization || '').replace(/^Bearer\s+/i, ''));
  const want = Buffer.from(ADMIN_TOKEN);
  return got.length === want.length && crypto.timingSafeEqual(got, want);
}

// Файл ищется сначала в config (свои картинки и меню), потом в public.
function inside(root, p) {
  const file = path.normalize(path.join(root, p));
  return file === root || file.startsWith(root + path.sep) ? file : null;
}
function serveFile(res, candidates, cache) {
  const tryNext = i => {
    if (i >= candidates.length) return send(res, 404, 'not found', 'text/plain; charset=utf-8');
    const file = candidates[i];
    if (!file) return tryNext(i + 1);
    fs.readFile(file, (err, data) => {
      if (err) return tryNext(i + 1);
      const ext = path.extname(file).toLowerCase();
      res.writeHead(200, { 'Content-Type': TYPES[ext] || 'application/octet-stream', 'Cache-Control': cache, ...SECURITY });
      res.end(data);
    });
  };
  tryNext(0);
}

// ---------- маршруты ----------
async function handle(req, res) {
  const url = new URL(req.url, 'http://x');
  const p = decodeURIComponent(url.pathname);

  if (p === '/api/health') return send(res, 200, { ok: true, voters: Object.keys(votes).length });
  if (p === '/api/votes' && req.method === 'GET') return send(res, 200, { votes });

  if (p === '/api/vote' && req.method === 'POST') {
    if (limited(req)) return send(res, 429, { error: 'too many requests' }, undefined, { 'Retry-After': '60' });
    try {
      const b = JSON.parse(await readBody(req));
      if (typeof b.id !== 'string' || !/^[\w-]{8,64}$/.test(b.id)) return send(res, 400, { error: 'bad id' });
      votes[b.id] = clean(b);
      store.put(b.id, votes[b.id], votes);
      return send(res, 200, { ok: true });
    } catch { return send(res, 400, { error: 'bad request' }); }
  }

  // админка: только если задан ADMIN_TOKEN, заголовок Authorization: Bearer <токен>
  if (p.startsWith('/api/admin/')) {
    if (!isAdmin(req)) return send(res, ADMIN_TOKEN ? 401 : 404, { error: ADMIN_TOKEN ? 'unauthorized' : 'admin disabled' });
    if (p === '/api/admin/export' && req.method === 'GET')
      return send(res, 200, JSON.stringify(votes, null, 1), 'application/json; charset=utf-8',
        { 'Content-Disposition': `attachment; filename="votes-${new Date().toISOString().slice(0, 10)}.json"` });
    if (p === '/api/admin/remove' && req.method === 'POST') {
      try {
        const { id } = JSON.parse(await readBody(req));
        if (!votes[id]) return send(res, 404, { error: 'no such voter' });
        delete votes[id]; await store.del(id, votes);
        return send(res, 200, { ok: true });
      } catch { return send(res, 400, { error: 'bad request' }); }
    }
    if (p === '/api/admin/reset' && req.method === 'POST') {
      const backup = path.join(DATA_DIR, `votes.backup-${Date.now()}.json`);
      fs.writeFileSync(backup, JSON.stringify(votes, null, 1));
      votes = {}; await store.clear();
      return send(res, 200, { ok: true, backup: path.basename(backup) });
    }
    return send(res, 404, { error: 'not found' });
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, { error: 'method not allowed' });

  // меню праздника: config/menu.js (или файл из MENU_FILE)
  if (p === '/config.js') {
    // MENU=en — встроенное меню-пример на другом языке (config/examples/menu.en.js)
    const lang = /^[a-z]{2}$/.test(env.MENU || '') && env.MENU !== 'ru' ? env.MENU : '';
    const menu = env.MENU_FILE ? path.resolve(env.MENU_FILE)
      : lang ? path.join(__dirname, 'config', 'examples', `menu.${lang}.js`)
      : path.join(CONFIG_DIR, 'menu.js');
    return serveFile(res, [menu, path.join(__dirname, 'config', 'menu.js')], 'no-cache');
  }
  if (p.startsWith('/img/')) {
    return serveFile(res, [inside(CONFIG_DIR, p), inside(PUBLIC_DIR, p)], 'public, max-age=86400');
  }
  const rel = p === '/' ? '/index.html' : p;
  const file = inside(PUBLIC_DIR, rel);
  if (!file) return send(res, 403, 'forbidden', 'text/plain; charset=utf-8');
  return serveFile(res, [file], rel.endsWith('.html') ? 'no-cache' : 'public, max-age=86400');
}

const server = http.createServer((req, res) => {
  handle(req, res).catch(e => { console.error(e); if (!res.headersSent) send(res, 500, { error: 'server error' }); });
});

if (require.main === module) {
  server.listen(PORT, HOST, () => {
    console.log(`Накрываем! слушает http://${HOST === '0.0.0.0' ? 'localhost' : HOST}:${PORT}`);
    console.log(`Голоса: ${store.name}${ADMIN_TOKEN ? ' · админ-API включён' : ''}`);
  });
  const stop = sig => {
    console.log(`${sig}: сохраняю голоса и выключаюсь`);
    server.close();
    store.flush().then(() => process.exit(0));
    setTimeout(() => process.exit(0), 3000).unref();
  };
  process.on('SIGTERM', () => stop('SIGTERM'));
  process.on('SIGINT', () => stop('SIGINT'));
}

module.exports = { server, store };
