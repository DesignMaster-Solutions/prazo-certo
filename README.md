# Prazo Certo — Brazilian court deadlines as an open agentic website

Entry for the [Open Agentic Web Challenge](https://cognizant-agenticweb.devpost.com/) (Cognizant AI Lab, Mozilla, MIT NANDA).
Entrant: Design Master Solutions LLC. Submission window: 11 Nov 2026 – 11 Jan 2027, 08:00 PT.
License: MIT (`LICENSE`). The vendored browser runtime stays under Apache 2.0 (`site/runtime/LICENSE.txt`).

## Who and what hurts

A Brazilian lawyer reads a court publication on 18 December and has 15 business days to answer.
Courts stop counting from 20 December to 20 January, Saturdays and Sundays never count, and each
state, court and city closes on days of its own. Counting one day wrong means the client's case is lost.
That 18 December publication is due on **12 February** in most of the state, **15 February** in the capital's civil courts
and **17 or 18 February** in the labour court of the same city.

## What the site does

- A visitor (lawyer, paralegal, the client) asks in plain words: "published 18/12/2026 in TJSP, 15 business days, when is it due?"
- **Code decides, the model explains:** the due date is computed by a deterministic calendar engine in the
  browser (CPC art. 219 business days, art. 224 start rule, CNJ recess 20/12–20/01, national and state
  holidays, and the days TJSP, TRT2 and TRF3 close in 2027, by city). The model only reads the question and explains the result, listing every skipped day.
- **Callable by peers:** other agentic websites (a law firm site, a client's personal agent, a docket tracker)
  call `compute_deadline` and `get_site_state` through the action bridge after a consent card.
  Read-only actions, no private data leaves the visitor's browser. `site/_headers` serves the manifest, network,
  links and `.well-known` files with `Access-Control-Allow-Origin: *` so a browser on another site can read them
  (`test/headers.test.js`; before 13 Dec 2026 they had no CORS header and the agentify-website `check_partner.mjs`
  failed with 2 errors against the live site).
- Bring your own LLM key (spec tenet three); the publisher pays for no inference.

## Measured, not described

The engine is checked case by case against a separate production calculator, from AdvPlan, a legal product our own team works on; the code is not shared
(advplan.com.br/calculadora-de-prazos, public, no login) on real publication dates, including the
recess and state holidays: 12 of 12 match. That agreement hid a gap both shared: the days a court closes on its own.
Since 21 Dec 2026 the engine carries the TJSP, TRT2 and TRF3 calendars for 2027, copied from the acts themselves, and 2,294 due
dates (3 courts, 32 cities) match a numpy count that reads the acts' text and never touches the engine. In TJSP those days
move 84 of the 242 possible 15-day due dates of the year. When the court is not named, the answer lists where else the same
period ends on another day. Sources, table and limits: `docs/parity.md`.

## Spec checklist (docs/worldwide_agentic_web_mvp_spec.md, MVP)

- [x] `prazo_certo.network.json` (Neuro SAN data model, declarative, public GET, CORS): built from `site/prazo_certo.hocon` by the skill's `build_network.mjs`, 0 errors
- [x] browser runtime copied unchanged from `skills/agentify-website/runtime/` (`site/runtime/`)
- [x] chat interface + LLM/key settings (deletable profiles): runtime chat mounted in `site/index.html` `#assistant`, `site/site.js` from the skill template (greeting filled, no irreversible action so no dialogs), palette `--ns-primary #0b5d4b`; calculator still works if the assistant fails to boot; `test/assistant.test.js`
- [x] site actions (`site/site-actions.js`): `get_site_state` and `explain_skipped_days` read, `compute_deadline` reversible write; all wrap `App.page`, `test/actions.test.js`
- [x] callable by peers: `site/bridge/bridge-actions.js` shares `compute_deadline` and `get_site_state` as reads with every agent site (public calendar rules only, no visitor data, no shared write); each call runs the page's own `Page` on a fresh store; `test/bridge.test.js`
- [x] one peer call with consent card (15 Dec 2026): `partner/` is a second agent site (Office Front Desk, served on `localhost:8090`) whose only tool is `https://prazo-certo.designmaster.workers.dev/prazo_certo`. Asked "Published in the DJe on 18/12/2026 in TJSP, 15 business days. When is it due?", it showed the card ([screenshot](docs/peer-call/1-consent-card.png)); after Allow the browser fetched the live network, ran it locally, `website_compute_deadline` ran on the partner's origin and the answer came back: **12 February 2027**, the same date as the engine and `test/bridge.test.js` ([screenshot](docs/peer-call/2-answer.png)). Model: qwen2.5:7b on a local Ollama (no paid key), 273 s end to end on CPU. Limit seen: the 7B model's prose list of skipped days was wrong (it names 29 February 2027); the date itself came from the engine. The calculator's own skipped-days list is the source to trust. `test/partner.test.js` guards the partner network and its peer allow-list.
- [x] English site with a Portuguese toggle (`site/i18n.js`: `?lang=pt`, saved choice, or a `pt` browser; the reasons of the skipped days are shown in English too, while the engine and the agent actions keep the Portuguese legal terms; `test/i18n.test.js`)
- [x] video in English (82 s, the site recorded in a browser, three courts and three last days): https://youtu.be/4Z0RDaxTjFE ; source `video/v2/demo.json` (`demo_slides.py`). It replaces the 14 Dec video, which gave 12 February for every São Paulo court
- [x] Devpost text, screenshots and test steps ready to paste: [`docs/SUBMISSION.md`](docs/SUBMISSION.md)
- [x] listed in `docs/agentic_websites.md`: PR https://github.com/cognizant-ai-labs/agentic-web/pull/216 approved and merged by the maintainer on 14 Dec 2026 (merge `5d81b35`); the row is line 137 of the [official list](https://github.com/cognizant-ai-labs/agentic-web/blob/main/docs/agentic_websites.md), right after AccordWeb (live `check_partner.mjs`: OK, callable from other sites)

## Status

Engine built (13/12/2026): `site/deadline.js`, 12/12 parity cases against the oracle (`docs/parity.md`).
Site built (13/12/2026): `site/index.html` + `site/app.js`. The form and the future agent call the same page
object (`App.page.computeDeadline`, `App.page.explainSkippedDays`, `App.page.getState`); bad input is refused
by returning `{ok:false, reason, field}` with no state change.
Agentified (13/12/2026): runtime copied unchanged, network.json built, BYOK chat, action bridge with CORS. Portuguese toggle and English video (14/12/2026). Listed in the official directory (14/12/2026, PR #216 merged). Peer call with the consent card recorded (15/12/2026). Source is public under the MIT license so the parity table linked from the live site can be read. TJSP, TRT2 and TRF3 court calendars, with `court` and `city` open to peer sites too (21/12/2026). `npm test`: 45 pass.
Open: Devpost Join and submission via the LLC representative, until 11 Jan 2027 08:00 PT.
