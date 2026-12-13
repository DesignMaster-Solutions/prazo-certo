import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerActions } from '../site/site-actions.js';
import { App } from '../site/app.js';

const read = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url)));
const actions = new Map();
registerActions({ register: (a) => actions.set(a.name, a) });

test('registered actions match the manifest agentTools and the network tools', () => {
  const manifest = read('../site/agent-manifest.json');
  assert.deepEqual([...actions.keys()].sort(), [...manifest.actions.agentTools].sort());
  const front = read('../site/prazo_certo.network.json').tools.find((t) => t.name === manifest.networks[0].front_man);
  for (const name of actions.keys()) assert.ok(front.tools.includes(`website_${name}`), name);
});

test('compute_deadline goes through the page object (oracle case) and explain groups the skipped days', () => {
  const a = actions.get('compute_deadline');
  assert.equal(a.effect, 'write');
  const r = a.execute({ madeAvailable: '2026-12-18', days: 15, counting: 'business', uf: 'SP' });
  assert.equal(r.result.due, '2027-02-12');
  assert.equal(App.page.getState().latest.due, '2027-02-12');
  const e = actions.get('explain_skipped_days').execute({});
  assert.equal(e.ok, true);
  assert.equal(e.groups.reduce((n, g) => n + g.dates.length, 0), r.result.skipped.length);
});

test('a refusal comes back as ok false with the field, not a throw', () => {
  const r = actions.get('compute_deadline').execute({ madeAvailable: '2026-12-18', days: 15, uf: 'XX' });
  assert.deepEqual([r.ok, r.field], [false, 'uf']);
});

test('the uf enum offers exactly the states the engine supports', () => {
  const uf = actions.get('compute_deadline').inputSchema.properties.uf.enum;
  assert.deepEqual(uf.slice(1), App.page.getState().supportedStates);
});
