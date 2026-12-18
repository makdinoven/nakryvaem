#!/usr/bin/env node
// Заполняет data/votes.json голосами вымышленных гостей — чтобы посмотреть, как выглядит заполненный стол.
// npm run demo            — только если голосов ещё нет
// npm run demo -- --force — перезаписать (старый файл сохранится рядом как .bak)
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');
const dataDir = path.resolve(process.env.DATA_DIR || path.join(root, 'data'));
const configDir = path.resolve(process.env.CONFIG_DIR || path.join(root, 'config'));
const file = path.join(dataDir, 'votes.json');
const force = process.argv.includes('--force');

const ctx = { window: {} };
const menuFile = process.env.MENU_FILE ? path.resolve(process.env.MENU_FILE) : path.join(configDir, 'menu.js');
vm.runInNewContext(fs.readFileSync(menuFile, 'utf8'), ctx);
const cats = ctx.window.NAKR.categories;

// разбор строк меню так же, как в index.html
const menu = cats.map(c => {
  const list = []; let last = null, i = 0;
  for (const r of c.rows.trim().split('\n')) {
    if (r[0] === '+') { last.vars++; continue; }
    last = { id: c.id + '-' + i++, vars: 0 }; list.push(last);
  }
  return { id: c.id, lim: c.pick ?? c.places + 1, list };
});

let seed = 7;
const rnd = n => { seed = (seed * 16807) % 2147483647; return seed % n; };
const names = ctx.window.NAKR.lang === 'en'
  ? ['Anna', 'Ben', 'Chloe', 'Dan', 'Emma', 'Finn', 'Grace', 'Harry', 'Ivy', 'Jack', 'Kate', 'Leo']
  : ['Аня', 'Борис', 'Вера', 'Гоша', 'Даша', 'Егор', 'Жанна', 'Зоя', 'Игорь', 'Катя', 'Лёша', 'Маша'];
const votes = {};
names.forEach((name, k) => {
  const picks = {};
  for (const c of menu) {
    if (rnd(5) === 0) continue; // кто-то пропускает категорию
    const pool = c.list.slice(0, Math.max(6, Math.ceil(c.list.length / 2)));
    const chosen = new Set();
    const n = 1 + rnd(c.lim);
    while (chosen.size < Math.min(n, pool.length)) {
      const d = pool[Math.min(rnd(pool.length), rnd(pool.length))]; // ближе к началу списка — популярнее
      chosen.add(d.vars ? d.id + '~' + rnd(d.vars) : d.id);
    }
    picks[c.id] = [...chosen];
  }
  votes['demo-guest-' + String(k).padStart(4, '0')] = { name, picks, vars: {}, custom: [], sent: true, t: Date.now() };
});

fs.mkdirSync(dataDir, { recursive: true });
if (fs.existsSync(file)) {
  if (!force) { console.error(`${file} уже есть. Чтобы перезаписать: npm run demo -- --force`); process.exit(1); }
  fs.copyFileSync(file, file + '.bak');
}
fs.writeFileSync(file, JSON.stringify(votes, null, 1));
console.log(`Записано ${names.length} демо-гостей в ${file}. Перезапустите сервер.`);
