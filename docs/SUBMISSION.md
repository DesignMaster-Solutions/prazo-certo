# Devpost submission text (ready to paste)

Open Agentic Web Challenge, https://cognizant-agenticweb.devpost.com/ . Submit before 11 Jan 2027, 08:00 PT. Entrant: Design Master Solutions LLC.

| Field | Value |
|---|---|
| Project name | Prazo Certo |
| Elevator pitch | One court notice in Brazil can have three different last days to file. Prazo Certo gives the right one for the right court, to people and to other agents. |
| Built with | javascript, neuro-san, hocon, cloudflare-workers, html, css |
| Website (try it out) | https://prazo-certo.designmaster.workers.dev |
| Code | https://github.com/DesignMaster-Solutions/prazo-certo |
| Video | https://youtu.be/4Z0RDaxTjFE (1 min 22 s) |
| Agent network (.json) | https://prazo-certo.designmaster.workers.dev/prazo_certo.network.json |
| Screenshots | `docs/screens/1-state-court-12-feb.png`, `docs/screens/2-labour-court-18-feb.png`, `docs/screens/3-peer-consent.png` |

## About the project

### Who it is for

A lawyer in Brazil receives a court notice on 18 December and has 15 business days to answer. When is the last day?
In most São Paulo state courts it is 12 February 2027. In the capital it is 15 February. In the labour court of the same
city it is 18 February. File one day late and the client loses the case, whatever the merits.

### What it does

- Computes the last day to file for three courts (TJSP, TRT2, TRF3), by city, and lists every day that did not count with its reason.
- Says where else the same period would end on another day, so nobody files by the wrong court's calendar.
- Answers questions in plain words, in English or Portuguese, with the visitor's own model key.
- Answers other agentic websites. A second site we built, a law office front desk with no calendar, asks the visitor for
  permission, calls Prazo Certo and gets the date back.

### How it uses the open agentic web

- `prazo_certo.network.json` is public and built from HOCON; the runtime is copied unchanged from the `agentify-website` skill and runs in the browser.
- The model reads the question and explains the answer. It never decides the date: `compute_deadline` runs a calendar engine in the page.
- The form, the assistant and the action bridge call the same page object, so a person and an agent get the same date.
- Only public calendar rules are shared with other sites, after a consent card.
- Prazo Certo is in the official list of agentic websites: https://github.com/cognizant-ai-labs/agentic-web/pull/216

### How we know the dates are right

We copied the closing days from the text of the courts' acts for 2027. A separate numpy program, which reads those texts and
never touches our engine, counted 2,294 due dates across 3 courts and 32 cities. All 2,294 match. In TJSP, the court's own
closing days move 84 of the 242 possible 15-day due dates of the year.

### What we learned

Our first check compared the engine with AdvPlan, a separate calculator our team also works on: 12 cases out of 12. Both were
missing the days a court closes on its own, so they agreed and, on some dates, were both a day early. Agreement between two programs was not proof; the acts were.

### Limits

Three courts, all in the state of São Paulo, calendar year 2027. City holidays outside the capital are covered only for TRT2.
Later local closures are not included. No lawyer has reviewed the results. It is not legal advice.

### Shared with the community

MIT licence. `site/courts.js` holds the 2027 closing days of the three courts and `parity/` holds the texts and the separate
count, so any legal tool can reuse them. `partner/` is a small second site that shows a full peer call.

### New work

The site, the engine and the calendars were built during the submission period (the browser runtime is the challenge's own); the first commit is from 13 December 2026.

## How to test (no key needed)

1. Open the website. The date and the 15 days are already filled in.
2. Choose **TJSP** in "Court calendar 2027" and press **Compute deadline**: Fri, 12 Feb 2027.
3. Choose the city **São Paulo** and compute again: Mon, 15 Feb 2027.
4. Choose **TRT2**, then the city **São Paulo**, and compute: Thu, 18 Feb 2027.
5. To use the assistant, add a model key under "AI model settings" and ask: "Published on 18/12/2026 in TJSP, 15 business days. When is it due?"
