#!/usr/bin/env python3
"""Build all wordcard CSVs (for wordcard-pdf) and duplex 10-up printable PDFs."""
import csv
import html
import json
import os
import shutil
import subprocess
import tempfile

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
QUIZ_JSON = os.path.join(BASE, "data", "quiz_data.json")
OUT_DIR = os.path.join(BASE, "wordcard")
os.makedirs(OUT_DIR, exist_ok=True)

CHAPTER_SHORT = {
    "theoretical/01_atomic_structure_bonding.md": "理1 結合・結晶",
    "theoretical/02_states_of_matter_gas.md": "理2 気体・蒸気圧",
    "theoretical/03_solutions_colloids.md": "理3 溶液・コロイド",
    "theoretical/04_thermochemistry_enthalpy.md": "理4 エンタルピーΔH",
    "theoretical/05_reaction_rate_equilibrium.md": "理5 速度・平衡・Ksp",
    "theoretical/06_acids_bases_redox_electrochem.md": "理6 酸塩基・電池",
    "theoretical/07_theoretical_cheatsheet.md": "理付録 総仕上げ",
    "inorganic/01_nonmetals_halogens_chalcogens.md": "無1 非金属①",
    "inorganic/02_nonmetals_nitrogen_carbon_silicon.md": "無2 非金属②・気体",
    "inorganic/03_typical_metals.md": "無3 典型金属",
    "inorganic/04_transition_metals.md": "無4 遷移金属・錯体",
    "inorganic/05_precipitation_qualitative.md": "無5 系統分離・沈殿",
    "inorganic/06_industrial_processes.md": "無6 工業製法・製錬",
    "inorganic/07_inorganic_cheatsheet.md": "無付録 総仕上げ",
    "organic/01_basic_isomers_analysis.md": "有1 異性体・構造決定",
    "organic/02_aliphatic_hydrocarbons.md": "有2 炭化水素",
    "organic/03_aliphatic_oxygen.md": "有3 酸素化合物・油脂",
    "organic/04_aromatic_compounds.md": "有4 芳香族・分離",
    "organic/05_saccharides.md": "有5 糖類",
    "organic/06_amino_acids_proteins.md": "有6 アミノ酸・核酸",
    "organic/07_synthetic_polymers.md": "有7 合成高分子",
    "organic/08_quick_reference_cheatsheet.md": "有付録 総仕上げ",
}

CARD_HTML = """<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="utf-8">
<title>{title}</title>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css">
<script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js"></script>
<script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/contrib/auto-render.min.js"
  onload="renderMathInElement(document.body, {{
    delimiters: [
      {{left: '$$', right: '$$', display: true}},
      {{left: '$', right: '$', display: false}}
    ],
    throwOnError: false
  }});"></script>
<style>
  @page {{ size: A4 portrait; margin: 10mm; }}
  * {{ box-sizing: border-box; }}
  body {{ margin: 0; padding: 0; font-family: "Noto Sans CJK JP", "Hiragino Sans", "Noto Sans JP", sans-serif; color: #111827; }}
  .sheet {{ width: 190mm; height: 275mm; display: grid; grid-template-columns: repeat(2, 1fr); grid-template-rows: repeat(5, 1fr); page-break-after: always; }}
  .sheet:last-child {{ page-break-after: auto; }}
  .card {{ border: 0.5pt dashed #94a3b8; padding: 4.5mm 5mm; display: flex; flex-direction: column; justify-content: center; overflow: hidden; }}
  .card.front {{ background: #ffffff; }}
  .card.back {{ background: #f8fafc; }}
  .card-meta {{ font-size: 7.2pt; font-weight: 700; color: #2563eb; margin-bottom: 2.5mm; }}
  .card.back .card-meta {{ color: #059669; }}
  .card-text {{ font-size: 8.5pt; line-height: 1.45; word-break: break-word; }}
  .card.front .card-text {{ font-weight: 700; }}
</style>
</head>
<body>
{sheets}
</body>
</html>
"""

def find_chrome():
    for c in [
        shutil.which("google-chrome"),
        shutil.which("google-chrome-stable"),
        shutil.which("chromium"),
        shutil.which("chromium-browser"),
        "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    ]:
        if c and os.path.exists(c):
            return c
    raise RuntimeError("Chrome/Chromium binary not found")

def main():
    db = json.load(open(QUIZ_JSON, encoding="utf-8"))

    def collect_cards(domain, allowed_lvs=("lv2", "lv3")):
        cards = []
        for path, ch_label in CHAPTER_SHORT.items():
            if not path.startswith(domain + "/"):
                continue
            for q in db.get(path, {}).get("questions", []):
                if q.get("type") != "qa" or q.get("lv") not in allowed_lvs:
                    continue
                lv_tag = q["lv"].upper()
                cards.append((f"【{ch_label} / {lv_tag}】\n{q['q']}", q["a"], ch_label, lv_tag, q["q"], q["a"]))
        return cards

    def write_csv(fname, cards):
        with open(os.path.join(OUT_DIR, fname), "w", encoding="utf-8-sig", newline="") as fp:
            w = csv.writer(fp, quoting=csv.QUOTE_MINIMAL)
            w.writerow(["問題", "答え"])
            for c in cards:
                w.writerow([c[0], c[1]])

    theo_cards = collect_cards("theoretical")
    inorg_cards = collect_cards("inorganic")
    org_lv2 = collect_cards("organic", ("lv2",))
    org_lv3 = collect_cards("organic", ("lv3",))
    org_cards = org_lv2 + org_lv3
    all_cards = theo_cards + inorg_cards + org_cards

    write_csv("theoretical_lv2_lv3_wordcards.csv", theo_cards)
    write_csv("inorganic_lv2_lv3_wordcards.csv", inorg_cards)
    write_csv("organic_lv2_wordcards.csv", org_lv2)
    write_csv("organic_lv3_wordcards.csv", org_lv3)
    write_csv("organic_lv2_lv3_wordcards.csv", org_cards)
    write_csv("all_chemistry_lv2_lv3_wordcards.csv", all_cards)

    chrome = find_chrome()
    jobs = [
        ("theoretical", "01_理論化学_暗記カード_Lv2-Lv3.pdf", "理論化学 暗記カード（Lv2・Lv3）", theo_cards),
        ("inorganic", "02_無機化学_暗記カード_Lv2-Lv3.pdf", "無機化学 暗記カード（Lv2・Lv3）", inorg_cards),
        ("organic", "03_有機化学_暗記カード_Lv2-Lv3.pdf", "有機化学 暗記カード（Lv2・Lv3）", org_cards),
    ]
    with tempfile.TemporaryDirectory() as tmpdir:
        for key, pdf_name, title, cards in jobs:
            sheets = []
            for start in range(0, len(cards), 10):
                chunk = list(cards[start:start + 10])
                while len(chunk) < 10:
                    chunk.append(None)
                f_cells = [
                    '<div class="card front"></div>' if c is None else
                    f'<div class="card front"><div class="card-meta">Q{start+i+1} ｜ {html.escape(c[2])} ({c[3]})</div><div class="card-text">{html.escape(c[4])}</div></div>'
                    for i, c in enumerate(chunk)
                ]
                sheets.append('<div class="sheet">\n' + "\n".join(f_cells) + '\n</div>')
                b_cells = []
                for r in range(5):
                    for col in (1, 0):
                        i = r * 2 + col
                        c = chunk[i]
                        b_cells.append(
                            '<div class="card back"></div>' if c is None else
                            f'<div class="card back"><div class="card-meta">A{start+i+1} ｜ {html.escape(c[2])} ({c[3]})</div><div class="card-text">{html.escape(c[5])}</div></div>'
                        )
                sheets.append('<div class="sheet">\n' + "\n".join(b_cells) + '\n</div>')

            html_path = os.path.join(tmpdir, f"wordcard_{key}.html")
            with open(html_path, "w", encoding="utf-8") as fp:
                fp.write(CARD_HTML.format(title=title, sheets="\n".join(sheets)))

            pdf_path = os.path.join(OUT_DIR, pdf_name)
            subprocess.run([
                chrome, "--headless", "--disable-gpu", "--no-sandbox",
                "--virtual-time-budget=10000",
                f"--print-to-pdf={pdf_path}",
                "--print-to-pdf-no-header",
                f"file://{html_path}",
            ], check=False)
            if not os.path.exists(pdf_path) or os.path.getsize(pdf_path) < 10000:
                raise RuntimeError(f"Failed to generate {pdf_path}")
            print(f"Generated {pdf_name} ({os.path.getsize(pdf_path)} bytes)")

if __name__ == "__main__":
    main()
