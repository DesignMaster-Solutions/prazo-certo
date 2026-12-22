# Parity with a separate production calculator

Disclosure: AdvPlan, the calculator used as oracle, is a legal product our own team works on. Its code is not shared with this engine.

Oracle: https://advplan.com.br/calculadora-de-prazos (public GET, no login; returns the due date and a
day-by-day table with the reason each day was skipped). Our engine (`site/deadline.js`, written from the
statutes, no oracle code) must match the due date and, for business-day terms, the exact list of skipped days.
Every mismatch is written here with the reason, never hidden.

Reproduce: `python3 -I parity/fetch_oracle.py parity/cases.json` (refreshes the oracle answers), then `npm test`.

## Result (13/12/2026): 12 of 12 due dates match; 10 of 10 business-day skip lists match

| case | made available | days | count | UF | oracle due | engine due | match |
|---|---|---|---|---|---|---|---|
| recess-tjsp | 2026-12-18 | 15 | uteis | SP | 2027-02-12 | 2027-02-12 | yes |
| carnival-sp | 2027-02-05 | 5 | uteis | SP | 2027-02-17 | 2027-02-17 | yes |
| good-friday-sp | 2027-03-24 | 10 | uteis | SP | 2027-04-09 | 2027-04-09 | yes |
| corpus-christi-sp | 2027-05-25 | 5 | uteis | SP | 2027-06-03 | 2027-06-03 | yes |
| sp-july-9 | 2027-07-06 | 5 | uteis | SP | 2027-07-15 | 2027-07-15 | yes |
| rj-no-july-9 | 2027-07-06 | 5 | uteis | RJ | 2027-07-14 | 2027-07-14 | yes |
| rj-sao-jorge | 2027-04-16 | 5 | uteis | RJ | 2027-04-28 | 2027-04-28 | yes |
| friday-to-monday | 2027-06-11 | 1 | uteis | SP | 2027-06-15 | 2027-06-15 | yes |
| national-only-oct-12 | 2027-10-08 | 5 | uteis | national | 2027-10-19 | 2027-10-19 | yes |
| nov-holidays-sp | 2027-11-12 | 5 | uteis | SP | 2027-11-23 | 2027-11-23 | yes |
| cpp-calendar-days | 2027-03-12 | 15 | corridos | SP | 2027-03-30 | 2027-03-30 | yes |
| cpp-ends-on-sunday | 2027-03-10 | 5 | corridos | SP | 2027-03-16 | 2027-03-16 | yes |

Covered: CNJ recess 20/12–20/01, Carnival Monday/Tuesday (Ash Wednesday counts), Good Friday, Corpus Christi,
SP 09/07, RJ 23/04, national-only (12/10, 15/11, 20/11), Friday availability → Monday publication,
CPP calendar days with the end moved off a non-business day.

The test was seen failing: removing Corpus Christi from the engine fails `parity corpus-christi-sp`.

## Court calendars (21/12/2026): 2,294 of 2,294 due dates match a separate count

The 12 cases above agree with the oracle on national and state holidays only. Neither side knew the days a court closes on
its own: the oracle answers 3 June for `corpus-christi-sp`, and TJSP has no court business on 28 May. In TJSP the court
calendar moves **84 of the 242** possible 15-business-day due dates for acts made available from 17 Dec 2026 to 19 Nov 2027,
140 of 242 in TRT2 and 101 of 242 in TRF3.

| made available, days | state holidays only | TJSP | TJSP, capital | TRT2 | TRT2, capital |
|---|---|---|---|---|---|
| 2026-12-18, 15 | 2027-02-12 | 2027-02-12 | 2027-02-15 | 2027-02-17 | 2027-02-18 |
| 2027-03-24, 10 | 2027-04-09 | 2027-04-12 | 2027-04-12 | 2027-04-12 | 2027-04-12 |
| 2027-05-25, 5 | 2027-06-03 | 2027-06-04 | 2027-06-04 | 2027-06-04 | 2027-06-04 |

Sources, with the text kept in `parity/acts/`:

- TJSP: Provimento CSM 2850/2026, 16 Nov 2026 (text as reproduced by Portal do RI; the court's own copy was not opened).
- TRT2: Portaria GP 19/2026, from the [court's repository](https://basis.trt2.jus.br/handle/123456789/18580). Its sole
  paragraph applies CPC 219 and 224 §1 to the days in the annex, which lists 32 cities.
- TRT2: Portaria GP/CR 30/2026, periods suspended on 21 and 22 Jan 2027
  ([court notice](https://ww2.trt2.jus.br/noticias/noticias/noticia/2a-regiao-prorroga-suspensao-de-prazos-processuais-ate-22-de-janeiro)).
- TRF3 (federal courts), read on the court's own site: [Portaria CATRF3R 59/2026](https://web.trf3.jus.br/atos-normativos/atos-normativos-dir/Conselho%20de%20Administra%C3%A7%C3%A3o/Portarias/2026/Portaria0059.htm)
  for the Tribunal, with 25 January closed at the São Paulo seat, and [Portaria CJF3R 867/2026](https://web.trf3.jus.br/atos-normativos/atos-normativos-dir/Conselho%20da%20Justi%C3%A7a/Portarias/2026/Portaria0867.htm)
  for the first-level courts, same days without 25 January. In the capital those courts also stop that day for the city holiday
  ([2024 notice](https://web.trf3.jus.br/noticias-sjsp/Noticiar/ExibirNoticia/1163-justica-federal-da-capital-opera-em-regime-de-plantao)); we did not find the 2027 act of the Diretoria do Foro.

`parity/court_due.py` reads the closed days from those texts and counts with numpy, without the engine:
`uv run --no-project --with numpy python3 parity/court_due.py`, then `npm test`. Taking 28 May out of `site/courts.js` fails the test.

## Not covered yet

- States other than SP and RJ are rejected with an explicit error, not silently counted as national-only.
- Courts other than TJSP, TRT2 and TRF3, the TRF3 courts in Mato Grosso do Sul, municipal holidays outside the capital for TJSP and TRF3, and any closure ordered after these
  acts. A day missing from the calendar makes the date too early, not too late.
- Ash Wednesday (10 Feb 2027) at TJSP and TRF3: the acts open the courts later that day (TRF3 at 14:00), and CPC 224 §1 may move a period that
  starts or ends on it. The engine counts it, which gives the earlier date.
- TRT2's two extra days (21 and 22 Jan 2027) do not apply to urgent measures and precatórios; the skipped day says so.
- CPP terms that cross the recess, and CPP publication on a Friday, have no oracle case yet.
