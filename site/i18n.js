// English / Portuguese toggle. The engine's skip reasons stay in Portuguese: they are the legal terms.
export const TEXT = {
  en: {
    toggle: 'Português',
    lede: "A lawyer in Brazil reads a publication on 18 December and has 15 business days. Courts stop from 20 December to 20 January, weekends never count, and each state adds holidays. One wrong day loses the client's case. Here the date is computed by code, and every skipped day is listed with its reason.",
    f_date: 'Made available in the court gazette (DJe)',
    f_days: 'Days',
    f_counting: 'Counting',
    o_business: 'Business days (civil, CPC art. 219)',
    o_calendar: 'Calendar days (criminal, CPP art. 798)',
    f_uf: 'State holidays',
    o_national: 'National only',
    submit: 'Compute deadline',
    due_label: 'Last day to file',
    skipped_h: 'Days that did not count',
    ask_h: 'Ask Prazo Certo',
    ask_p: 'Ask in plain words, in English or Portuguese. The assistant fills the calculator above with your case and explains which days were skipped and why; the date itself always comes from the calendar engine.',
    ask_note: "Your messages and this page's result go to the LLM provider you choose in the settings below, with your own key. The calculator above works without it.",
    note_a: 'Checked case by case against an independent production calculator: 12 of 12 deadlines identical, see',
    note_link: 'the parity table',
    note_b: '. Not legal advice; local court ordinances (portarias) are not included yet.',
  },
  pt: {
    toggle: 'English',
    lede: 'O advogado lê a publicação em 18 de dezembro e tem 15 dias úteis. Os tribunais param de 20 de dezembro a 20 de janeiro, fim de semana nunca conta e cada estado soma os seus feriados. Um dia errado perde a causa do cliente. Aqui a data sai do código, e cada dia pulado aparece com o motivo.',
    f_date: 'Disponibilizado no Diário da Justiça (DJe)',
    f_days: 'Dias',
    f_counting: 'Contagem',
    o_business: 'Dias úteis (cível, CPC art. 219)',
    o_calendar: 'Dias corridos (penal, CPP art. 798)',
    f_uf: 'Feriados estaduais',
    o_national: 'Só nacionais',
    submit: 'Calcular prazo',
    due_label: 'Último dia para protocolar',
    skipped_h: 'Dias que não contaram',
    ask_h: 'Pergunte ao Prazo Certo',
    ask_p: 'Pergunte do seu jeito, em português ou inglês. O assistente preenche a calculadora acima com o seu caso e explica quais dias foram pulados e por quê; a data sempre sai do motor de calendário.',
    ask_note: 'Suas mensagens e o resultado desta página vão ao provedor de IA que você escolher nas configurações abaixo, com a sua própria chave. A calculadora acima funciona sem ele.',
    note_a: 'Conferido caso a caso com uma calculadora independente em produção: 12 de 12 prazos idênticos, veja',
    note_link: 'a tabela de paridade',
    note_b: '. Não é consultoria jurídica; portarias locais dos tribunais ainda não estão incluídas.',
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
