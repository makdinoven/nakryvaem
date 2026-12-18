'use strict';
// STORAGE=sqlite: перенос из votes.json, сохранение голосов и их переживание перезапуска.
const { test } = require('node:test');
const assert = require('node:assert');
const { spawn } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

let hasSqlite = true;
try { process.removeAllListeners('warning'); require('node:sqlite'); } catch { hasSqlite = false; }

const root = path.join(__dirname, '..');
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function start(dir, port) {
  const p = spawn(process.execPath, [path.join(root, 'server.js')], {
    env: { ...process.env, STORAGE: 'sqlite', DATA_DIR: dir, PORT: String(port), ADMIN_TOKEN: 'tok' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let out = '';
  p.stdout.on('data', d => { out += d; });
  p.stderr.on('data', d => { out += d; });
  for (let i = 0; i < 50; i++) {
    try { if ((await fetch(`http://127.0.0.1:${port}/api/health`)).ok) return { p, log: () => out }; } catch {}
    await sleep(100);
  }
  p.kill();
  throw new Error('сервер не запустился:\n' + out);
}
const stop = s => new Promise(r => { s.p.on('exit', r); s.p.kill('SIGTERM'); });

test('SQLite: переезд с JSON, голоса переживают перезапуск', { skip: !hasSqlite && 'нужен Node.js 22.5+' }, async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'new-year-table-sqlite-'));
  const port = 20000 + Math.floor(Math.random() * 20000);
  fs.writeFileSync(path.join(dir, 'votes.json'), JSON.stringify({ 'old-guest-0001': { name: 'Старый', picks: { salaty: ['salaty-1'] }, vars: {}, custom: [], t: 1 } }));
  try {
    let s = await start(dir, port);
    assert.match(s.log(), /Перенесено 1/);
    assert.ok(fs.existsSync(path.join(dir, 'votes.json.migrated')));
    assert.ok(fs.existsSync(path.join(dir, 'votes.db')));

    const r = await fetch(`http://127.0.0.1:${port}/api/vote`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: 'new-guest-0002', name: 'Новый', picks: { salaty: ['salaty-0~1'] } }),
    });
    assert.equal(r.status, 200);
    assert.doesNotMatch(s.log(), /ExperimentalWarning/);
    await stop(s);

    s = await start(dir, port);
    const { votes } = await (await fetch(`http://127.0.0.1:${port}/api/votes`)).json();
    assert.deepEqual(Object.keys(votes).sort(), ['new-guest-0002', 'old-guest-0001']);
    assert.deepEqual(votes['new-guest-0002'].picks, { salaty: ['salaty-0~1'] });

    const rm = await fetch(`http://127.0.0.1:${port}/api/admin/remove`, { method: 'POST', headers: { Authorization: 'Bearer tok' }, body: JSON.stringify({ id: 'old-guest-0001' }) });
    assert.equal(rm.status, 200);
    await stop(s);

    s = await start(dir, port);
    const after = (await (await fetch(`http://127.0.0.1:${port}/api/votes`)).json()).votes;
    assert.deepEqual(Object.keys(after), ['new-guest-0002']);
    await stop(s);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
