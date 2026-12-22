// Page object for Prazo Certo: the form and the agent call the same operations (agentify-website step 4).
import { computeDeadline, STATE } from './deadline.js';
import { COURTS, localDays } from './courts.js';
import { fmt, metaLine, noteLines, reasonText, initLang } from './i18n.js';

const FIELD = [[/^invalid date/, 'madeAvailable'], [/^days/, 'days'], [/^counting/, 'counting'], [/^state/, 'uf'], [/^court/, 'court'], [/^city/, 'city']];

// Where in São Paulo the same period would end on another day, so nobody files by the wrong court's calendar.
function elsewhere(q, due) {
  if (q.uf !== 'SP' || q.city || q.counting !== 'business') return [];
  const out = new Map();
  for (const court of q.court ? [q.court] : Object.keys(COURTS)) {
    const at = (city) => computeDeadline({ ...q, local: localDays(court, city) }).due;
    const region = at('');
    for (const city of ['', ...Object.keys(COURTS[court].cities)]) {
      const d = city ? at(city) : region;
      if (d === due || (city && d === region)) continue;
      out.set(d, [...(out.get(d) || []), city ? `${court} (${city})` : court]);
    }
  }
  return [...out].sort().map(([d, where]) => ({ due: d, where }));
}

export class Page {
  #version = 0;
  #latest = null;

  getState() {
    return structuredClone({ version: this.#version, supportedStates: Object.keys(STATE),
      supportedCourts: Object.entries(COURTS).map(([court, c]) => ({ court, uf: 'SP', year: 2027, cities: Object.keys(c.cities) })), latest: this.#latest });
  }

  computeDeadline({ madeAvailable, days, counting = 'business', uf = '', court = '', city = '' }) {
    let result;
    if (court && !uf) uf = 'SP'; // TJSP and TRT2 sit in São Paulo; TRF3 here means its courts in that state
    try {
      const local = localDays(court, city);
      if (court && uf !== 'SP') throw new Error(`court ${court} sits in SP, not in ${uf}`);
      if (court === 'TRT2' && counting === 'calendar') throw new Error('counting: labour court periods run in business days (CLT art. 775)');
      result = computeDeadline({ madeAvailable, days, counting, uf, local });
      result.elsewhere = elsewhere({ madeAvailable, days, counting, uf, court, city }, result.due);
      // The acts read cover 2027; the recess hides any earlier or later closure only inside this window.
      result.courtCalendarComplete = !!court && result.start >= '2027-01-01' && result.due <= '2027-12-31';
    } catch (e) {
      const field = FIELD.find(([re]) => re.test(e.message))?.[1];
      if (!field) throw e; // unexpected failure, not a refusal
      return { ok: false, reason: e.message, field };
    }
    this.#latest = { query: { madeAvailable, days, counting, uf, court, city }, ...result };
    this.#version++;
    this.render();
    return { ok: true, version: this.#version, result: structuredClone(this.#latest) };
  }

  explainSkippedDays() {
    if (!this.#latest) return { ok: false, reason: 'no deadline computed yet: call compute_deadline first', field: 'latest' };
    const groups = new Map();
    for (const s of this.#latest.skipped) groups.set(s.reason, [...(groups.get(s.reason) || []), s.date]);
    return { ok: true, due: this.#latest.due, groups: [...groups].map(([reason, dates]) => ({ reason, dates })) };
  }

  render() {
    const out = typeof document !== 'undefined' && document.getElementById('result');
    if (!out || !this.#latest) return; // no page (Node, or the bridge frame)
    const r = this.#latest;
    out.hidden = false;
    out.querySelector('[data-due]').textContent = fmt(r.due);
    out.querySelector('[data-meta]').textContent = metaLine(r);
    out.querySelector('[data-elsewhere]').replaceChildren(...noteLines(r).map((text) => {
      const p = document.createElement('p');
      p.textContent = text;
      return p;
    }));
    const list = out.querySelector('[data-skipped]');
    list.replaceChildren(...this.explainSkippedDays().groups.map((g) => {
      const li = document.createElement('li');
      li.innerHTML = `<strong></strong> <span></span>`;
      li.firstChild.textContent = `${reasonText(g.reason)} (${g.dates.length})`;
      li.lastChild.textContent = g.dates.map((d) => d.slice(8, 10) + '/' + d.slice(5, 7)).join(', ');
      return li;
    }));
  }
}

export class App { static page = new Page(); }

const form = typeof document !== 'undefined' && document.getElementById('deadline-form');
if (form) {
  const sel = form.elements.uf;
  for (const uf of Object.keys(STATE)) sel.append(new Option(uf, uf));
  const court = form.elements.court, city = form.elements.city;
  for (const c of Object.keys(COURTS)) court.append(new Option(c, c));
  court.addEventListener('change', () => {
    city.length = 1;
    for (const c of Object.keys(COURTS[court.value]?.cities || {})) city.append(new Option(c, c));
    city.disabled = !court.value;
    if (court.value) sel.value = 'SP';
  });
  initLang(() => App.page.render());
  form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    for (const el of form.elements) el.setCustomValidity?.('');
    const f = form.elements;
    const r = App.page.computeDeadline({ madeAvailable: f.madeAvailable.value, days: Number(f.days.value), counting: f.counting.value, uf: f.uf.value, court: f.court.value, city: f.city.value });
    if (!r.ok) { f[r.field]?.setCustomValidity(r.reason); form.reportValidity(); }
  });
}
