# Parity with an independent production calculator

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

## Not covered yet

- States other than SP and RJ are rejected with an explicit error, not silently counted as national-only.
- Court-specific suspensions (portarias by comarca) are not modelled; the oracle includes them when a comarca is given.
- CPP terms that cross the recess, and CPP publication on a Friday, have no oracle case yet.
