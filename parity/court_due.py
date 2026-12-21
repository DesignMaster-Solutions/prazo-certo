"""Expected due dates for the court calendars, without our engine: the closed days are read from the text of
the acts in parity/acts/ and counted with numpy.
uv run --no-project --with numpy python3 parity/court_due.py"""
import json, re
from pathlib import Path
import numpy as np

HERE = Path(__file__).parent
D = np.timedelta64(1, "D")
MONTHS = "janeiro fevereiro março abril maio junho julho agosto setembro outubro novembro dezembro".split()
FEDERAL = ["2026-12-25", "2027-01-01", "2027-02-08", "2027-02-09", "2027-03-26", "2027-04-21", "2027-05-27", "2027-07-09",
           "2027-09-07", "2027-10-12", "2027-11-02", "2027-11-15", "2027-12-25"]  # national + SP state
RECESS = [str(d) for a, b in [("2026-12-20", "2027-01-21"), ("2027-12-20", "2028-01-21")] for d in np.arange(a, b, dtype="datetime64[D]")]

def tjsp():
    art1 = (HERE / "acts/tjsp-provimento-csm-2850-2026.txt").read_text().split("§ 1º")[0]
    return [f"2027-{MONTHS.index(m) + 1:02d}-{int(d):02d}" for d, m in re.findall(r"(\d+)º? de (\w+) – \w+", art1)]

def trt2():
    """Annex rows: day, weekday, scope, holiday, law. A long city name wraps to the lines above and below its row."""
    out, month = {}, None
    lines = [l for l in (HERE / "acts/trt2-portaria-gp-19-2026.txt").read_text().replace("\f", "").splitlines()
             if l.strip() and not re.search(r"Fonte:|Justiça do Trabalho: Cad|2, 14 ago", l)]
    cells = lambda l: re.split(r"\s{2,}", l.strip())
    for i, l in enumerate(lines):
        if l.strip().lower() in MONTHS:
            month = MONTHS.index(l.strip().lower()) + 1
        m = re.match(r"\s*(\d+)º?\s+(?:Seg|Ter|Qua|Qui|Sex|Sáb|Dom)\.\s+(.*)", l)
        if not (m and month):
            continue
        scope = cells(m[2])[0]
        if re.match(r"Corpus|Aniversário|Feriado|Lei", scope):
            scope = f"{cells(lines[i - 1])[0]} {cells(lines[i + 1])[0]}"
        out.setdefault(re.sub(r"\s*\([Ss]ede\)", "", scope), set()).add(f"2027-{month:02d}-{int(m[1]):02d}")
    return out

def trf3(name):
    """Art. 1 is a table (one or two days per row), art. 2 a sentence. Rows that apply only in Mato Grosso do Sul are left out."""
    art1, art2 = re.search(r"Art\. 1\.º(.*?)Art\. 2\.º(.*?)§ 1\.º", (HERE / "acts" / name).read_text(), re.S).groups()
    rows = [l for l in art1.splitlines() if not re.search(r"somente (?:no Estado|para a Turma Regional) de Mato Grosso do Sul", l, re.I)]
    out = []
    for days, m in re.findall(r"((?:\d+(?:\.º)?(?:, | e )?)+) de (\w+)", "\n".join(l.split("|")[1] for l in rows if l.count("|") > 2)):
        out += [f"2027-{MONTHS.index(m) + 1:02d}-{int(d):02d}" for d in re.findall(r"\d+", days)]
    return out + [f"2027-{MONTHS.index(m) + 1:02d}-{int(d):02d}" for d, m in re.findall(r"(\d+) de ([a-zç]+)", art2)]

def due(made, days, closed, suspended=()):
    closed = np.array(sorted(set(FEDERAL) | set(closed)), "datetime64[D]")
    stopped = np.array(sorted(set(map(str, closed)) | set(RECESS) | set(suspended)), "datetime64[D]")
    published = np.busday_offset(np.datetime64(made) + D, 0, "forward", holidays=closed)
    start = np.busday_offset(published + D, 0, "forward", holidays=stopped)
    return str(np.busday_offset(start, days - 1, holidays=stopped))

T, annex = tjsp(), trt2()
region = annex.pop("Segunda Região")
calendars = [("TJSP", "", T, []), ("TJSP", "São Paulo", T + ["2027-01-25"], [])]  # 25 Jan: city law 14.485/2007, in the TRT2 annex
calendars += [("TRT2", c, region | annex.get(c, set()), ["2027-01-21", "2027-01-22"]) for c in ["", *sorted(annex)]]
first, seat = trf3("trf3-portaria-cjf3r-867-2026.txt"), trf3("trf3-portaria-catrf3r-59-2026.txt")
assert set(seat) - set(first) == {"2027-01-25"} and not set(first) - set(seat)  # both levels close on the same days but one
calendars += [("TRF3", "", first, []), ("TRF3", "São Paulo", seat, [])]
made = [str(d) for d in np.arange("2026-12-17", "2027-11-20", 11, dtype="datetime64[D]")]
cases = [[court, city, m, n, due(m, n, closed, susp)] for court, city, closed, susp in calendars for m in made for n in (5, 15)]
(HERE / "court_cases.json").write_text("[\n" + ",\n".join(json.dumps(c, ensure_ascii=False) for c in cases) + "\n]\n")
year = [str(d) for d in np.arange("2026-12-17", "2027-11-20", dtype="datetime64[D]") if np.is_busday(d)]
for name, closed, susp in [("TJSP", T, []), ("TJSP, city of São Paulo", T + ["2027-01-25"], []), ("TRT2", region, ["2027-01-21", "2027-01-22"]),
                           ("TRF3", first, []), ("TRF3, city of São Paulo", seat, [])]:
    for n in (5, 15):
        moved = sum(due(m, n, closed, susp) != due(m, n, []) for m in year)
        print(f"{name}, {n} days: the court calendar moves {moved} of {len(year)} due dates")
print(len(cases), "cases,", len(annex), "cities, TJSP act days", len(T))
