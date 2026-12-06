"""Gera dados.js a partir da planilha do trabalho (aba 01_Problema, matriz de decisão).
Uso: python scripts/gerar_dados.py caminho/da/planilha.xlsx
Requer: pip install openpyxl"""
import sys, os, json, openpyxl
BASE = os.path.dirname(os.path.abspath(__file__))
src = sys.argv[1] if len(sys.argv) > 1 else sys.exit(__doc__)
ws = openpyxl.load_workbook(src, data_only=True)["01_Problema"]
rows, seen = [], {}
for r in range(19, 43):                      # linhas 19 a 42 = 24 alternativas
    nome, campus, e, cv, v, k, t = [ws.cell(r, c).value for c in range(1, 8)]
    sigla, _, inst = nome.partition(" - ")
    cidade, _, uf = campus.rpartition(" - ")
    key = (nome, campus)
    seen[key] = seen.get(key, 0) + 1
    rows.append({"i": sigla.strip(), "n": inst.strip(), "c": cidade.strip(), "u": uf.strip(),
                 "e": e, "r": cv, "v": v, "k": k, "t": t, "_": key, "d": seen[key]})
for x in rows:                                # d>0 só nas alternativas com linha repetida (ex.: Unesp integral/noturno)
    if seen[x.pop("_")] == 1: x["d"] = 0
pesos = {"SWING": [ws.cell(r, 5).value for r in range(10, 15)], "ROC": [ws.cell(r, 6).value for r in range(10, 15)]}
js = "const D=" + json.dumps(rows, ensure_ascii=False, separators=(",", ":")) + ",P=" + json.dumps(pesos) + ";\n"
open(os.path.join(BASE, "..", "dados.js"), "w", encoding="utf-8").write(js)
print(len(rows), "alternativas gravadas em dados.js")
