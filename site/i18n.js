// English / Portuguese toggle. The engine and the agent actions keep the Portuguese legal terms; the page translates them.
export const TEXT = {
  en: {
    toggle: 'Português',
    lede: "A lawyer in Brazil reads a publication on 18 December and has 15 business days. Courts stop from 20 December to 20 January, weekends never count, and each state, court and city closes on days of its own. One wrong day loses the client's case. Here the date is computed by code, and every skipped day is listed with its reason.",
    f_date: 'Made available in the court gazette (DJe)',
    f_days: 'Days',
    f_counting: 'Counting',
    o_business: 'Business days (civil, CPC art. 219)',
    o_calendar: 'Calendar days (criminal, CPP art. 798)',
    f_uf: 'State holidays',
    o_national: 'National only',
    f_court: 'Court calendar 2027',
    o_nocourt: 'Not chosen',
    f_city: 'City of the court',
    o_nocity: 'Another city, or not sure',
    submit: 'Compute deadline',
    due_label: 'Last day to file',
    skipped_h: 'Days that did not count',
    ask_h: 'Ask Prazo Certo',
    ask_p: 'Ask in plain words, in English or Portuguese. The assistant fills the calculator above with your case and explains which days were skipped and why; the date itself always comes from the calendar engine.',
    ask_note: "Your messages and this page's result go to the LLM provider you choose in the settings below, with your own key. The calculator above works without it.",
    note_a: 'Court calendars come from the acts that close the courts in 2027: Provimento CSM 2850/2026 (TJSP), Portarias GP 19/2026, GP/CR 30/2026 (TRT2), CATRF3R 59/2026 and CJF3R 867/2026 (TRF3, state of São Paulo). 2,294 due dates match a separate count, see',
    note_link: 'how it was checked',
    note_b: '. Not legal advice. Closures of other courts and later local ordinances are not included.',
  },
  pt: {
    toggle: 'English',
    lede: 'O advogado lê a publicação em 18 de dezembro e tem 15 dias úteis. Os tribunais param de 20 de dezembro a 20 de janeiro, fim de semana nunca conta e cada estado, tribunal e cidade fecha em dias próprios. Um dia errado perde a causa do cliente. Aqui a data sai do código, e cada dia pulado aparece com o motivo.',
    f_date: 'Disponibilizado no Diário da Justiça (DJe)',
    f_days: 'Dias',
    f_counting: 'Contagem',
    o_business: 'Dias úteis (cível, CPC art. 219)',
    o_calendar: 'Dias corridos (penal, CPP art. 798)',
    f_uf: 'Feriados estaduais',
    o_national: 'Só nacionais',
    f_court: 'Calendário do tribunal 2027',
    o_nocourt: 'Não escolhido',
    f_city: 'Cidade do juízo',
    o_nocity: 'Outra cidade ou não sei',
    submit: 'Calcular prazo',
    due_label: 'Último dia para protocolar',
    skipped_h: 'Dias que não contaram',
    ask_h: 'Pergunte ao Prazo Certo',
    ask_p: 'Pergunte do seu jeito, em português ou inglês. O assistente preenche a calculadora acima com o seu caso e explica quais dias foram pulados e por quê; a data sempre sai do motor de calendário.',
    ask_note: 'Suas mensagens e o resultado desta página vão ao provedor de IA que você escolher nas configurações abaixo, com a sua própria chave. A calculadora acima funciona sem ele.',
    note_a: 'Os calendários vêm dos atos que fecham os tribunais em 2027: Provimento CSM 2850/2026 (TJSP), Portarias GP 19/2026, GP/CR 30/2026 (TRT2), CATRF3R 59/2026 e CJF3R 867/2026 (TRF3, estado de São Paulo). 2.294 vencimentos batem com uma contagem separada, veja',
    note_link: 'como foi conferido',
    note_b: '. Não é consultoria jurídica. Fechamentos de outros tribunais e portarias locais posteriores não estão incluídos.',
  },
};

const LOCALE = { en: 'en-GB', pt: 'pt-BR' };
let current = 'en';

export const lang = () => current;

export function pickLang(search, saved, browser) {
  const asked = new URLSearchParams(search).get('lang');
  for (const l of [asked, saved]) if (l in TEXT) return l;
  return String(browser || '').toLowerCase().startsWith('pt') ? 'pt' : 'en';
}

export const fmt = (d, l = current) => new Date(d + 'T00:00:00Z').toLocaleDateString(LOCALE[l],
  { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' });

export function metaLine(r, l = current) {
  const n = r.skipped.length;
  return l === 'pt'
    ? `Publicado ${fmt(r.published, l)} · contagem começa ${fmt(r.start, l)} · ${n} dias não contados`
    : `Published ${fmt(r.published, l)} · counting starts ${fmt(r.start, l)} · ${n} days skipped`;
}

const REASON_EN = [['sábado', 'Saturday'], ['domingo', 'Sunday'], ['recesso forense (20/12 a 20/01)', 'court recess (20 Dec to 20 Jan)'],
  ['feriado nacional', 'national holiday'], ['feriado estadual', 'state holiday'], ['feriado municipal', 'city holiday'],
  ['sem expediente', 'court closed'], ['prazos suspensos (não vale para medidas de urgência nem precatórios)', 'periods suspended (not for urgent measures or court-ordered government payments)'],
  ['Confraternização Universal', "New Year's Day"], ['Dia do Trabalho', 'Labour Day'], ['Independência', 'Independence Day'],
  ['Nossa Senhora Aparecida', 'Our Lady of Aparecida'], ['Finados', "All Souls' Day"], ['Proclamação da República', 'Republic Day'],
  ['Consciência Negra (Lei 14.759/2023)', 'Black Awareness Day (Law 14.759/2023)'], ['Natal', 'Christmas'],
  ['Revolução Constitucionalista', '1932 Constitutionalist Revolution'], ['São Jorge', "Saint George's Day"],
  ['Carnaval (segunda)', 'Carnival (Monday)'], ['Carnaval (terça)', 'Carnival (Tuesday)'], ['Sexta-feira Santa', 'Good Friday'],
  [' e CJF3R', ' and CJF3R']];

export const reasonText = (r, l = current) => l === 'pt' ? r : REASON_EN.reduce((t, [pt, en]) => t.replace(pt, en), r);

// What the visitor must know next to the date: other São Paulo calendars that end the period on another day.
export function noteLines(r, l = current) {
  const pt = l === 'pt', out = [];
  if (r.elsewhere?.length) out.push(pt ? 'Mesmo prazo, outro calendário:' : 'Same period, another calendar:');
  for (const e of r.elsewhere || []) out.push(`${fmt(e.due, l)}: ${e.where.join(', ')}`);
  if (!r.query?.court) out.push(pt ? 'Nenhum calendário de tribunal escolhido: os dias em que só o tribunal fecha não foram descontados.' : 'No court calendar chosen: days when only the court is closed were counted.');
  else if (!r.courtCalendarComplete) out.push(pt ? 'O calendário do tribunal lido aqui cobre só 2027: confira os dias fechados fora desse ano.' : 'The court calendar read here covers 2027 only: check the closed days outside that year.');
  return out;
}

export function setLang(l, onChange) {
  current = l in TEXT ? l : 'en';
  document.documentElement.lang = current === 'pt' ? 'pt-BR' : 'en';
  for (const el of document.querySelectorAll('[data-i18n]')) el.textContent = TEXT[current][el.dataset.i18n];
  const btn = document.getElementById('lang-toggle');
  if (btn) { btn.textContent = TEXT[current].toggle; btn.lang = current === 'pt' ? 'en' : 'pt-BR'; }
  try { localStorage.setItem('prazo-certo-lang', current); } catch { /* private mode: choice lasts this visit */ }
  onChange?.();
}

export function initLang(onChange) {
  let saved = null;
  try { saved = localStorage.getItem('prazo-certo-lang'); } catch { /* ignore */ }
  setLang(pickLang(location.search, saved, navigator.language), onChange);
  document.getElementById('lang-toggle')?.addEventListener('click', () => setLang(current === 'pt' ? 'en' : 'pt', onChange));
}
