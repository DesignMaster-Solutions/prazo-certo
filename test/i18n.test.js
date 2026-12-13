import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { TEXT, pickLang, metaLine } from '../site/i18n.js';

const html = readFileSync(new URL('../site/index.html', import.meta.url), 'utf8');
const keys = [...html.matchAll(/data-i18n="([^"]+)"/g)].map((m) => m[1]);

test('every translatable piece of the page has English and Portuguese text', () => {
  for (const k of ['lede', 'f_date', 'f_days', 'f_counting', 'o_business', 'o_calendar', 'f_uf', 'o_national', 'submit', 'due_label', 'skipped_h', 'ask_h']) {
    assert.ok(keys.includes(k), `index.html lacks data-i18n="${k}"`);
  }
  for (const k of keys) {
    assert.ok(TEXT.en[k] && TEXT.pt[k], `missing text for ${k}`);
    assert.notEqual(TEXT.en[k], TEXT.pt[k], `${k} is not translated`);
  }
  assert.match(html, /id="lang-toggle"/);
});

test('language comes from ?lang=, then the saved choice, then the browser', () => {
  assert.equal(pickLang('?lang=pt', 'en', 'en-US'), 'pt');
  assert.equal(pickLang('', 'pt', 'en-US'), 'pt');
  assert.equal(pickLang('', null, 'pt-BR'), 'pt');
  assert.equal(pickLang('', null, 'en-US'), 'en');
  assert.equal(pickLang('?lang=xx', null, 'de'), 'en');
});

test('the result line is written in the chosen language', () => {
  const r = { published: '2026-12-21', start: '2027-01-21', skipped: new Array(40) };
  assert.match(metaLine(r, 'pt'), /^Publicado .* · contagem começa .* · 40 dias não contados$/);
  assert.match(metaLine(r, 'en'), /^Published .* · counting starts .* · 40 days skipped$/);
});
