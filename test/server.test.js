'use strict';
const { test, before, after } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'new-year-table-'));
process.env.DATA_DIR = dir;
process.env.ADMIN_TOKEN = 'secret-token';
process.env.RATE_LIMIT = '1000';
const { server } = require('../server.js');
let base;

before(() => new Promise(r => server.listen(0, '127.0.0.1', () => { base = `http://127.0.0.1:${server.address().port}`; r(); })));
after(() => { server.close(); fs.rmSync(dir, { recursive: true, force: true }); });

const post = (p, body, headers = {}) => fetch(base + p, { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body) });
const auth = { Authorization: 'Bearer secret-token' };

test('отдаёт страницу, меню и картинки', async () => {
  const html = await fetch(base + '/');
  assert.equal(html.status, 200);
  assert.match(await html.text(), /config\.js/);
  const cfg = await (await fetch(base + '/config.js')).text();
  assert.match(cfg, /window\.NAKR/);
  assert.equal((await fetch(base + '/img/favicon.svg')).status, 200);
  assert.equal((await fetch(base + '/i18n.js')).status, 200);
  assert.equal((await fetch(base + '/api/health')).status, 200);
});

test('не выпускает за пределы public', async () => {
  const r = await fetch(base + '/..%2fserver.js');
  assert.notEqual(r.status, 200);
  const r2 = await fetch(base + '/img/..%2f..%2fserver.js');
  assert.notEqual(r2.status, 200);
});

test('сохраняет и чистит голос', async () => {
  const r = await post('/api/vote', { id: 'guest-12345678', name: '  Маша  ', picks: { salaty: ['salaty-0~1', 'bad id!'], 'bad cat!': ['x'] }, sent: true });
  assert.equal(r.status, 200);
  const { votes } = await (await fetch(base + '/api/votes')).json();
  assert.equal(votes['guest-12345678'].name, 'Маша');
  assert.deepEqual(votes['guest-12345678'].picks, { salaty: ['salaty-0~1'] });
  await new Promise(r => setTimeout(r, 100));
  assert.ok(JSON.parse(fs.readFileSync(path.join(dir, 'votes.json'), 'utf8'))['guest-12345678']);
});

test('отклоняет плохой id и битый JSON', async () => {
  assert.equal((await post('/api/vote', { id: 'x', picks: {} })).status, 400);
  const r = await fetch(base + '/api/vote', { method: 'POST', body: '{oops' });
  assert.equal(r.status, 400);
});

test('админ-API требует токен', async () => {
  assert.equal((await fetch(base + '/api/admin/export')).status, 401);
  const exp = await fetch(base + '/api/admin/export', { headers: auth });
  assert.equal(exp.status, 200);
  assert.ok((await exp.json())['guest-12345678']);
  assert.equal((await post('/api/admin/remove', { id: 'guest-12345678' }, auth)).status, 200);
  await post('/api/vote', { id: 'guest-87654321', name: 'Петя', picks: {} });
  const rs = await post('/api/admin/reset', {}, auth);
  assert.equal(rs.status, 200);
  const { votes } = await (await fetch(base + '/api/votes')).json();
  assert.deepEqual(votes, {});
  assert.ok(fs.readdirSync(dir).some(f => f.startsWith('votes.backup-')));
});
