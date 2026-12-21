// Court calendars against due dates counted by parity/court_due.py from the text of the acts.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { App, Page } from '../site/app.js';
import { TEXT, noteLines } from '../site/i18n.js';

const cases = JSON.parse(readFileSync(new URL('../parity/court_cases.json', import.meta.url)));
const ask = (q) => new Page().computeDeadline({ madeAvailable: '2026-12-18', days: 15, ...q });

test('every due date matches the separate count from the acts, for each court and city', () => {
  assert.ok(cases.length > 2000);
  for (const [court, city, madeAvailable, days, due] of cases)
    assert.equal(ask({ court, city, madeAvailable, days }).result.due, due, `${court} ${city} ${madeAvailable} ${days}`);
});
test('the page offers exactly the cities named in the act', () => {
  const inAct = new Set(cases.filter((c) => c[0] === 'TRT2' && c[1]).map((c) => c[1]));
  const trt2 = App.page.getState().supportedCourts.find((c) => c.court === 'TRT2');
  assert.deepEqual([...trt2.cities].sort(), [...inAct].sort());
});
test('SP without a court says where the same period ends on another day', () => {
  const r = ask({ uf: 'SP' }).result;
  assert.equal(r.due, '2027-02-12');
  assert.deepEqual(r.elsewhere.find((e) => e.due === '2027-02-15').where, ['TJSP (São Paulo)', 'TRF3 (São Paulo)']);
  assert.ok(r.elsewhere.find((e) => e.where.includes('TRT2')));
  assert.match(noteLines(r, 'en').join('\n'), /Mon, 15 Feb 2027: TJSP \(São Paulo\), TRF3 \(São Paulo\)[\s\S]*No court calendar chosen/);
  assert.match(noteLines(r, 'pt').join('\n'), /Mesmo prazo/);
});
test('the answer for a named court and city stands alone', () => {
  const r = ask({ court: 'TJSP', city: 'São Paulo' }).result;
  assert.deepEqual([r.due, r.elsewhere, r.courtCalendarComplete, r.query.uf], ['2027-02-15', [], true, 'SP']);
  assert.deepEqual(noteLines(r, 'en'), []);
});
test('outside 2027 the court calendar is reported as incomplete', () => {
  for (const madeAvailable of ['2026-10-20', '2027-12-13'])
    assert.equal(ask({ court: 'TJSP', madeAvailable }).result.courtCalendarComplete, false, madeAvailable);
});
test('a criminal period that ends on a day the court is closed moves to the next open day', () => {
  // 21 Oct published 22 Oct, starts Mon 25 Oct; the 4th day is 28 Oct (Dia do Servidor)
  assert.equal(ask({ court: 'TJSP', counting: 'calendar', madeAvailable: '2027-10-21', days: 4 }).result.due, '2027-10-29');
});
test('refuses what the calendars do not cover, naming the field', () => {
  for (const [q, field] of [[{ court: 'TJMG' }, 'court'], [{ court: 'TJSP', uf: 'RJ' }, 'court'], [{ city: 'Santos' }, 'city'],
    [{ court: 'TJSP', city: 'Santos' }, 'city'], [{ court: 'TRT2', counting: 'calendar' }, 'counting']]) {
    const r = ask(q);
    assert.deepEqual([r.ok, r.field], [false, field], JSON.stringify(q));
  }
});
test('the page states the number of checked dates that ship in parity/', () => {
  assert.ok(TEXT.en.note_a.includes(cases.length.toLocaleString('en-US')));
  assert.ok(TEXT.pt.note_a.includes(cases.length.toLocaleString('pt-BR')));
});
