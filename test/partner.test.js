// The partner demo (partner/) is a second agent site whose only tool is the live Prazo Certo network.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const PEER = 'https://prazo-certo.designmaster.workers.dev/prazo_certo';
const read = (f) => JSON.parse(readFileSync(new URL(`../partner/${f}`, import.meta.url)));

test('partner network calls Prazo Certo by its exact URL and has no calendar of its own', () => {
  const net = read('office_front_desk.network.json');
  const tools = JSON.stringify(net);
  assert.ok(tools.includes(PEER));
  assert.ok(!tools.includes('website_compute_deadline'));
});

test('partner manifest allows only the Prazo Certo origin', () => {
  const m = read('agent-manifest.json');
  assert.deepEqual(m.allowed_peers, [new URL(PEER).origin]);
  assert.equal(m.peer_policy.mode, 'closed');
});
