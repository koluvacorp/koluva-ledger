'use strict';
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const C = require('../www/js/core.js');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const map = { date: 0, amount: 2, note: 3 };

test('PIN: bloquear deja la app inerte y sin modal ni paleta', () => {
  const settings = read('www/js/settings.js');
  assert.match(settings, /L\.closeModal\(\)[\s\S]*pl-pal[\s\S]*setInert\(true\)/);
  assert.match(settings, /setInert\(false\);\s*el\.remove\(\)/);
  assert.match(read('www/js/plus.js'), /getElementById\('lock'\)/);
  assert.match(read('www/js/app.js'), /getElementById\('lock'\)\) return resolve/);
});

test('CSV propio: respeta la columna type y omite transferencias', () => {
  const rows = [['date', 'type', 'amount', 'note'], ['2026-11-01', 'exp', '50', 'a'], ['2026-11-02', 'inc', '80', 'b'], ['2026-11-03', 'xfer', '10', 'c']];
  const { out, bad } = C.csvToTx(rows, map);
  assert.deepEqual(out.map(o => o.kind), ['exp', 'inc']);
  assert.equal(bad.length, 1);
});

test('importes: miles con punto sin romper decimales', () => {
  const cases = { '1.234': 1234, '$ 1.500': 1500, '1.234.567': 1234567, '-1.500': -1500, '1.5': 1.5, '12.34': 12.34, '0.500': 0.5, '1234.567': 1234.567, '1.234,56': 1234.56, '1,234.56': 1234.56 };
  for (const [s, n] of Object.entries(cases)) assert.equal(C.parseAmount(s), n, s);
});

test('Borrar todo no deja datos anteriores en .bak', async () => {
  const mem = new Map();
  const localStorage = { getItem: k => mem.has(k) ? mem.get(k) : null, setItem: (k, v) => mem.set(k, v) };
  const window = { LEDGER_CFG: { version: '0', repo: 'x/y' }, LedgerCore: C };
  vm.runInNewContext(read('www/js/store.js'), { window, self: window, localStorage, setTimeout, clearTimeout, addEventListener() {}, document: {} });
  const S = window.LedgerStore;
  S.replace({ secret: 'SECRETO' }); await S.flush();
  await S.wipe({ v: 1 });
  assert.ok(mem.size >= 2);
  for (const v of mem.values()) assert.doesNotMatch(v, /SECRETO/);
});

test('reanudar una recurrencia automática no genera lo pausado', () => {
  const s = C.emptyState();
  const r = { id: 'r', name: 'x', kind: 'exp', amt: 1, acc: 'a', every: 'day', start: '2026-01-01', auto: true, paused: true, lastGen: '2026-01-05' };
  s.rec.push(r);
  C.togglePause(r, '2026-03-10');
  assert.equal(C.applyDueRecurring(s, '2026-03-10'), 1);
  C.togglePause(r, '2026-03-10'); C.togglePause(r, '2026-03-10');
  assert.equal(C.applyDueRecurring(s, '2026-03-10'), 0);
});

test('conversión entre monedas exige tasa', () => {
  const s = C.emptyState('es', 'USD'); s.rates.EUR = 1.2; s.rates.ARS = 0.001;
  assert.equal(C.convert(s, 100, 'EUR', 'USD'), 120);
  assert.equal(C.convert(s, 120, 'USD', 'EUR'), 100);
  assert.equal(C.convert(s, 1, 'EUR', 'ARS'), 1200);
  assert.equal(C.convert(s, 5, 'GBP', 'GBP'), 5);
  assert.ok(Number.isNaN(C.convert(s, 5, 'GBP', 'USD')));
});

test('CSV con fecha MM/DD/AAAA', () => {
  const rows = [['date', 'x', 'amount', 'note'], ['03/04/2026', '', '5', ''], ['12/31/2026', '', '5', '']];
  assert.deepEqual(C.csvToTx(rows, { ...map, mdy: true }).out.map(o => o.date), ['2026-03-04', '2026-12-31']);
  assert.equal(C.csvToTx(rows, map).out[0].date, '2026-04-03');
  assert.equal(C.guessMDY(rows, 0), true);
  assert.equal(C.guessMDY([['date'], ['31/12/2026']], 0), false);
});

test('CSV: los números negativos no se escapan, el texto peligroso sí', () => {
  assert.equal(C.toCSV([[-50, '-50', '=1']]), "-50,'-50,'=1");
});

test('Android reprograma recordatorios al reiniciar', () => {
  for (const f of ['android/app/src/main/AndroidManifest.xml', 'tools/android-setup.cjs']) {
    assert.match(read(f), /BOOT_COMPLETED/);
    assert.match(read(f), /RECEIVE_BOOT_COMPLETED/);
  }
  assert.match(read('android-src/java/ReminderReceiver.java'), /ACTION_BOOT_COMPLETED/);
});
