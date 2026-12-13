// Step 6 of agentify-website: the assistant is mounted on the page, words filled in, page works without it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../site/index.html', import.meta.url), 'utf8');
const siteJs = readFileSync(new URL('../site/site.js', import.meta.url), 'utf8');
const css = readFileSync(new URL('../site/style.css', import.meta.url), 'utf8');

test('index mounts the assistant section with the ids site.js and the runtime use', () => {
  const section = html.match(/<section id="assistant"[\s\S]*?<\/section>/);
  assert.ok(section, 'assistant section missing');
  for (const id of ['assistant-status', 'agent-app']) assert.ok(section[0].includes(`id="${id}"`), id);
  for (const slot of ['header', 'chat', 'agents', 'settings']) assert.ok(section[0].includes(`data-ns-slot="${slot}"`), slot);
  assert.ok(!/TODO|<Site name>/.test(section[0]), 'section still has template text');
  assert.match(html, /<script type="module" src="site\.js"><\/script>/);
});

test('site.js greeting filled, imports the real page module, no irreversible dialogs', () => {
  assert.ok(!/GREETING = "TODO/.test(siteJs), 'GREETING not filled');
  assert.match(siteJs, /from "\.\/app\.js"/);
  assert.ok(!siteJs.includes('<irreversible_action>'), 'template dialog left in DIALOGS');
});

test('page no longer claims nothing leaves the browser once a chat can send it', () => {
  assert.ok(!/no data leaves|nothing is sent/i.test(html) && !/\. Runs in your browser\./.test(html), 'stale privacy line');
});

test('the form button style does not leak into the runtime buttons', () => {
  assert.ok(!/^button \{/m.test(css), 'bare button rule styles the chat buttons too');
  assert.match(css, /#agent-app \{[\s\S]*--ns-primary: #0b5d4b/);
});
