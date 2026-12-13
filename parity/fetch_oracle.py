"""Fetch oracle results for parity/cases.json inputs; writes expected due date and skipped days."""
import json, re, html, sys, urllib.request, urllib.parse

MONTHS = {m: i + 1 for i, m in enumerate("janeiro fevereiro março abril maio junho julho agosto setembro outubro novembro dezembro".split())}

def oracle(c):
    q = urllib.parse.urlencode({"data": c["date"], "dias": c["days"], "contagem": c["count"],
                                "marco": "disponibilizacao", "uf": c.get("uf", ""), "orgao": "tj"})
    raw = urllib.request.urlopen(urllib.request.Request("https://advplan.com.br/calculadora-de-prazos?" + q, headers={"User-Agent": "Mozilla/5.0 (Macintosh) prazo-certo-parity"}), timeout=20).read().decode()
    t = re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", re.sub(r"<(script|style).*?</\1>", "", raw, flags=re.S))))
    m = re.search(r"Vencimento \S+, (\d+) de (\w+) de (\d{4})", t)
    if not m:
        sys.exit(f"no due date for {c}")
    due = f"{m[3]}-{MONTHS[m[2]]:02d}-{int(m[1]):02d}"
    skipped = [f"{y}-{mo}-{d}" for d, mo, y in re.findall(r"\w{3}, (\d\d)/(\d\d)/(\d{4}) não ", t)]
    return {"due": due, "skipped": skipped}

cases = json.load(open(sys.argv[1]))
for c in cases:
    c["oracle"] = oracle(c)
    print(c["id"], c["oracle"]["due"], len(c["oracle"]["skipped"]), "skipped")
json.dump(cases, open(sys.argv[1], "w"), indent=1, ensure_ascii=False)
