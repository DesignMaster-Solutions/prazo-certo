import { test } from 'node:test';
import assert from 'node:assert/strict';
import { App } from '../site/app.js';

test('computeDeadline returns the due date and every skipped day (oracle case)', () => {
  const r = App.page.computeDeadline({ madeAvailable: '2026-12-18', days: 15, counting: 'business', uf: 'SP' });
  assert.equal(r.ok, true);
  assert.equal(r.result.due, '2027-02-12');
  assert.ok(r.result.skipped.some((s) => s.date === '2026-12-25'));
  assert.equal(App.page.getState().latest.due, '2027-02-12');
});

test('refuses bad input by returning, without changing state', () => {
  const before = App.page.getState();
  for (const [args, field] of [
    [{ madeAvailable: '2027-02-30', days: 5 }, 'madeAvailable'],
    [{ madeAvailable: '2027-02-01', days: 0 }, 'days'],
    [{ madeAvailable: '2027-02-01', days: 5, uf: 'XX' }, 'uf'],
  ]) {
    const r = App.page.computeDeadline(args);
    assert.equal(r.ok, false);
    assert.equal(r.field, field);
    assert.ok(r.reason);
  }
  assert.deepEqual(App.page.getState(), before);
});

test('explainSkippedDays groups the skipped days by reason', () => {
  App.page.computeDeadline({ madeAvailable: '2026-12-18', days: 15, uf: 'SP' });
  const r = App.page.explainSkippedDays();
  assert.equal(r.ok, true);
  assert.ok(r.groups.find((g) => g.reason.startsWith('recesso')).dates.length > 10);
});

test('the live page parity link names a table that ships in this repo, under MIT', async () => {
  const { readFileSync } = await import('node:fs');
  const html = readFileSync(new URL('../site/index.html', import.meta.url), 'utf8');
  assert.match(html, /href="https:\/\/github.com\/DesignMaster-Solutions\/prazo-certo\/blob\/main\/docs\/parity.md"/);
  const parity = readFileSync(new URL('../docs/parity.md', import.meta.url), 'utf8');
  assert.match(parity, /12 of 12 due dates match/);
  const license = readFileSync(new URL('../LICENSE', import.meta.url), 'utf8');
  assert.match(license, /^MIT License/);
});
