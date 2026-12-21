// What other agent sites may call through the action bridge (agentify-website linking.md, "Share reads").
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { registerActions } from '../site/bridge/bridge-actions.js';
import { registerActions as registerPage } from '../site/site-actions.js';

const shared = new Map();
registerActions({ register: (a) => shared.set(a.name, a) });
const page = new Map();
registerPage({ register: (a) => page.set(a.name, a) });

test('bridge shares only reads, named and shaped like the page actions', () => {
  assert.deepEqual([...shared.keys()].sort(), ['compute_deadline', 'get_site_state']);
  for (const a of shared.values()) {
    assert.equal(a.effect, 'read');
    assert.equal(a.availability, 'bridge');
    assert.deepEqual(a.callerOrigins, ['*']); // public calendar rules only, no visitor data
    assert.deepEqual(a.inputSchema, page.get(a.name).inputSchema);
  }
});

test('bridge compute_deadline matches the engine: TJSP, 18/12/2026, 15 business days', async () => {
  const r = await shared.get('compute_deadline').execute({ madeAvailable: '2026-12-18', days: 15, uf: 'SP' });
  assert.equal(r.ok, true);
  assert.equal(r.result.due, '2027-02-12');
  assert.ok(r.result.skipped.some((d) => d.reason.startsWith('recesso')));
});

test('bridge refuses bad input with a reason and the field', async () => {
  const r = await shared.get('compute_deadline').execute({ madeAvailable: '2026-12-18', days: 15, uf: 'MG' });
  assert.deepEqual([r.ok, r.field], [false, 'uf']);
});

test('bridge state carries no visitor data', async () => {
  const s = await shared.get('get_site_state').execute({});
  assert.deepEqual(Object.keys(s).sort(), ['supportedCourts', 'supportedStates']);
});
