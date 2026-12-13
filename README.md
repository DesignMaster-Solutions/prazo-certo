# Prazo Certo — Brazilian court deadlines as an open agentic website

Entry for the [Open Agentic Web Challenge](https://cognizant-agenticweb.devpost.com/) (Cognizant AI Lab, Mozilla, MIT NANDA).
Entrant: Design Master Solutions LLC. Submission window: 11 Nov 2026 – 11 Jan 2027, 08:00 PT.

## Who and what hurts

A Brazilian lawyer reads a court publication on 18 December and has 15 business days to answer.
Courts stop counting from 20 December to 20 January, Saturdays and Sundays never count, and each
state and court adds its own holidays. Counting one day wrong means the client's case is lost.

## What the site does

- A visitor (lawyer, paralegal, the client) asks in plain words: "published 18/12/2026 in TJSP, 15 business days, when is it due?"
- **Code decides, the model explains:** the due date is computed by a deterministic calendar engine in the
  browser (CPC art. 219 business days, art. 224 start rule, CNJ recess 20/12–20/01, national and state
  holidays). The model only reads the question and explains the result, listing every skipped day.
- **Callable by peers:** other agentic websites (a law firm site, a client's personal agent, a docket tracker)
  call `compute_deadline` and `explain_skipped_days` through the action bridge after a consent card.
  Read-only actions, no private data leaves the visitor's browser.
- Bring your own LLM key (spec tenet three); the publisher pays for no inference.

## Measured, not described

The engine is checked case by case against an independent production calculator
(advplan.com.br/calculadora-de-prazos, public, no login) on real publication dates, including the
recess and state holidays. The match rate and every mismatch go in `docs/parity.md`.

## Spec checklist (docs/worldwide_agentic_web_mvp_spec.md, MVP)

- [ ] `prazo_certo.network.json` (Neuro SAN data model, declarative, public GET, CORS)
- [ ] browser runtime copied unchanged from `skills/agentify-website/runtime/`
- [ ] chat interface + LLM/key settings (deletable profiles)
- [ ] site actions: read-only, validated arguments
- [ ] callable by peers (action bridge) + one peer call with consent card
- [ ] English site, Portuguese toggle; video in English; screenshots
- [ ] listed in `docs/agentic_websites.md` (PR to cognizant-ai-labs/agentic-web)

## Status

Engine built (13/12/2026): `src/deadline.js`, 12/12 parity cases against the oracle (`docs/parity.md`), `npm test`.
Next: agentic site (runtime, network.json, interface). Registration via the LLC representative pending.
