# Parity with an independent production calculator

Oracle: https://advplan.com.br/calculadora-de-prazos (public GET, no login; returns the due date and a
day-by-day table with the reason each day was skipped). Our engine must match the due date and the
list of skipped days. Every mismatch is written here with the reason, never hidden.

## Oracle sample (read 13/12/2026)

`?data=2026-12-18&dias=15&contagem=uteis&marco=disponibilizacao&uf=SP&orgao=tj`

- Made available Fri 18/12/2026 → published Mon 21/12/2026 (next business day)
- Recess 20/12–20/01 skipped, 25/12 and 01/01 national holidays
- First day of the term: Thu 21/01/2027 · 15 business days with SP holidays
- **Due: Fri 12/02/2027**

## Engine vs oracle

| case | oracle | engine | match |
|---|---|---|---|
| 18/12/2026, 15 business days, TJSP | 12/02/2027 | not built | — |
