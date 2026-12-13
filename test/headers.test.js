// Other sites' browsers must be able to read the public agent files (agentify-website bundle_and_hosting.md, "Static hosting").
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const rules = new Map();
let path = null;
for (const line of readFileSync(new URL('../site/_headers', import.meta.url), 'utf8').split('\n')) {
  if (!line.trim()) continue;
  if (!/^\s/.test(line)) { path = line.trim(); rules.set(path, []); } else rules.get(path).push(line.trim());
}

test('public agent files are readable cross-origin', () => {
  for (const p of ['/agent-manifest.json', '/prazo_certo.network.json', '/links.json', '/agent-mcp.json',
    '/.well-known/nsdeploy.json', '/.well-known/nsdeploy-agent.json']) {
    assert.ok(rules.get(p)?.includes('Access-Control-Allow-Origin: *'), p);
  }
});

test('the sandbox worker is locked down and the bridge stays frameable', () => {
  assert.ok(rules.get('/runtime/sandbox-worker.js')?.some((h) => h.startsWith("Content-Security-Policy: default-src 'none'")));
  for (const hs of rules.values()) assert.ok(!hs.some((h) => /X-Frame-Options|frame-ancestors/i.test(h)));
});
