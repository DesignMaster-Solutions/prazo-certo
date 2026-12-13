import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { computeDeadline } from '../site/deadline.js';

const cases = JSON.parse(readFileSync(new URL('../parity/cases.json', import.meta.url)));

for (const c of cases) {
  test(`parity ${c.id}`, () => {
    const r = computeDeadline({ madeAvailable: c.date, days: c.days, counting: c.count === 'uteis' ? 'business' : 'calendar', uf: c.uf });
    assert.equal(r.due, c.oracle.due);
    if (c.count === 'uteis') assert.deepEqual(r.skipped.map((s) => s.date), c.oracle.skipped);
  });
}

test('rejects bad input', () => {
  assert.throws(() => computeDeadline({ madeAvailable: '2027-02-30', days: 5 }));
  assert.throws(() => computeDeadline({ madeAvailable: '2027-02-01', days: 0 }));
  assert.throws(() => computeDeadline({ madeAvailable: '2027-02-01', days: 5, uf: 'XX' }));
});
