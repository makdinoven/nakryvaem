'use strict';
// Словари интерфейса: у всех языков одинаковый набор ключей, а все ключи из index.html есть в словаре.
const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');
const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(root, 'public/i18n.js'), 'utf8'), ctx);
const dicts = ctx.window.NAKR_I18N;

test('во всех языках одинаковые ключи', () => {
  const base = Object.keys(dicts.ru).sort();
  for (const [lang, d] of Object.entries(dicts)) assert.deepEqual(Object.keys(d).sort(), base, `язык ${lang}`);
});

test('все ключи из index.html переведены', () => {
  const html = fs.readFileSync(path.join(root, 'public/index.html'), 'utf8');
  const used = new Set();
  for (const m of html.matchAll(/\bt\(\s*'([A-Za-z0-9]+)'/g)) used.add(m[1]);
  for (const m of html.matchAll(/data-i18n(?:-aria|-ph)?="([A-Za-z0-9]+)"/g)) used.add(m[1]);
  for (const m of html.matchAll(/t\([^)]*\?\s*'([A-Za-z0-9]+)'\s*:\s*'([A-Za-z0-9]+)'/g)) { used.add(m[1]); used.add(m[2]); }
  const missing = [...used].filter(k => !(k in dicts.ru));
  assert.deepEqual(missing, []);
});

test('меню-примеры загружаются', () => {
  for (const f of ['config/menu.js', 'config/examples/menu.en.js']) {
    const c = { window: {} };
    vm.runInNewContext(fs.readFileSync(path.join(root, f), 'utf8'), c);
    assert.ok(c.window.NAKR.categories.length > 0, f);
    assert.ok(dicts[c.window.NAKR.lang], `${f}: нет словаря для lang=${c.window.NAKR.lang}`);
    for (const cat of c.window.NAKR.categories)
      for (const r of cat.rows.trim().split('\n')) {
        const img = (r[0] === '+' ? r.slice(1).split('|')[2] : r.split('|')[0]) || '';
        if (img.trim()) assert.ok(fs.existsSync(path.join(root, 'public/img', img.trim() + '.webp')), `${f}: нет картинки ${img}`);
      }
  }
});
