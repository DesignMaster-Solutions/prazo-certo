// Page object for Prazo Certo: the form and the agent call the same operations (agentify-website step 4).
import { computeDeadline, STATE } from './deadline.js';

const FIELD = [[/^invalid date/, 'madeAvailable'], [/^days/, 'days'], [/^counting/, 'counting'], [/^state/, 'uf']];
const fmt = (d) => new Date(d + 'T00:00:00Z').toLocaleDateString('en-GB', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' });

export class Page {
  #version = 0;
  #latest = null;

  getState() {
    return structuredClone({ version: this.#version, supportedStates: Object.keys(STATE), latest: this.#latest });
  }

  computeDeadline({ madeAvailable, days, counting = 'business', uf = '' }) {
    let result;
    try {
      result = computeDeadline({ madeAvailable, days, counting, uf });
    } catch (e) {
      const field = FIELD.find(([re]) => re.test(e.message))?.[1];
      if (!field) throw e; // unexpected failure, not a refusal
      return { ok: false, reason: e.message, field };
    }
    this.#latest = { query: { madeAvailable, days, counting, uf }, ...result };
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
    out.querySelector('[data-meta]').textContent =
      `Published ${fmt(r.published)} · counting starts ${fmt(r.start)} · ${r.skipped.length} days skipped`;
    const list = out.querySelector('[data-skipped]');
    list.replaceChildren(...this.explainSkippedDays().groups.map((g) => {
      const li = document.createElement('li');
      li.innerHTML = `<strong></strong> <span></span>`;
      li.firstChild.textContent = `${g.reason} (${g.dates.length})`;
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
  form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    for (const el of form.elements) el.setCustomValidity?.('');
    const f = form.elements;
    const r = App.page.computeDeadline({ madeAvailable: f.madeAvailable.value, days: Number(f.days.value), counting: f.counting.value, uf: f.uf.value });
    if (!r.ok) { f[r.field]?.setCustomValidity(r.reason); form.reportValidity(); }
  });
}
