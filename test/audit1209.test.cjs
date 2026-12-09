'use strict';
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const C = require('../www/js/core.js');
const bank = (open = 310) => { const s = C.emptyState('es', 'USD'); s.accounts = [{ id: 'a', name: 'B', type: 'bank', cur: 'USD', open }]; return s; };
const rec = o => ({ id: 'r', name: 'x', kind: 'exp', amt: 50, acc: 'a', every: 'month', interval: 1, start: '2026-12-01', ...o });

test('gasto de hoy se descuenta una sola vez y los pagos recurrentes no cuentan', () => {
  const s = bank(); s.tx = [{ id: 't', date: '2026-12-01', amt: 10, kind: 'exp', acc: 'a' }];
  let sp = C.safeToSpend(s, '2026-12-01');
  assert.equal(sp.perDay, 10); assert.equal(sp.left, 0);
  s.tx[0].rec = 'r'; sp = C.safeToSpend(s, '2026-12-01');
  assert.equal(sp.spentToday, 0); assert.equal(sp.left, C.round2(300 / 31));
});

test('recurrentes: reloj atrasado no duplica y cuenta archivada no genera', () => {
  const s = bank(); s.rec = [rec({ auto: true })];
  assert.equal(C.applyDueRecurring(s, '2026-12-02'), 1);
  assert.equal(C.applyDueRecurring(s, '2026-11-30'), 0);
  assert.equal(C.applyDueRecurring(s, '2026-12-02'), 0);
  s.accounts[0].archived = true;
  assert.equal(C.applyDueRecurring(s, '2027-01-02'), 0); assert.equal(C.upcoming(s, 60, '2027-01-02').length, 0);
});

test('pronóstico incluye lo que vence hoy sin pagar', () => {
  const s = bank(); s.rec = [rec({})];
  const f = C.forecast(s, 10, '2026-12-01');
  assert.equal(f.series[0].bal, 310); assert.equal(f.end, 260);
});

test('cambiar la moneda base re-expresa las tasas', () => {
  const s = bank(); s.rates = { EUR: 1.2, ARS: 0.001 };
  C.rebase(s, 'EUR');
  assert.equal(s.settings.currency, 'EUR'); assert.equal(C.convert(s, 1.2, 'USD', 'EUR'), 1); assert.equal(C.convert(s, 1200, 'ARS', 'USD'), 1.2);
  C.rebase(s, 'GBP'); assert.deepEqual(s.rates, {});
});

test('copia importada: los ids no pueden inyectar HTML', () => {
  const evil = '"><img src=x>';
  const s = C.sanitize({ v: 1, accounts: [{ id: evil }], cats: [{ id: evil }], tx: [{ id: evil, date: '2026-12-01', amt: 1, acc: evil }], shared: [{ id: evil, date: '2026-12-01', parts: [evil, 'me'] }] });
  assert.doesNotMatch(JSON.stringify([s.accounts[0].id, s.cats[0].id, s.tx[0].id, s.tx[0].acc, s.shared[0].parts]), /[<>]/);
  assert.equal(s.shared[0].parts[1], 'me');
});

test('borrar una persona no cambia la cuota de los demás; importar reprograma avisos', () => {
  const read = f => fs.readFileSync(path.join(__dirname, '../www/js', f), 'utf8');
  assert.doesNotMatch(read('pages2.js'), /parts: \(e\.parts/);
  assert.match(read('settings.js'), /S\.replace\(next\); L\.changed\(\)/);
});
