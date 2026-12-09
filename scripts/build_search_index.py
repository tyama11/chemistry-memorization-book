#!/usr/bin/env python3
"""Build lightweight data/search_index.json from all 24 chapters."""
import json
import os
import re

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(BASE, "data", "search_index.json")
os.makedirs(os.path.dirname(OUT), exist_ok=True)

ORDERED_PAGES = [
    ("00_unified_principles.md", "序章", "高校化学の5大統一原理", "core"),
    ("theoretical/01_atomic_structure_bonding.md", "Stage 1-1", "原子構造・化学結合・結晶格子", "theoretical"),
    ("organic/01_basic_isomers_analysis.md", "Stage 1-2", "異性体・立体化学・構造決定の鉄則", "organic"),
    ("organic/02_aliphatic_hydrocarbons.md", "Stage 1-3", "脂肪族炭化水素（結合角・マルコフニコフ則）", "organic"),
    ("theoretical/02_states_of_matter_gas.md", "Stage 2-1", "物質の状態変化・気体の法則・実在気体", "theoretical"),
    ("theoretical/03_solutions_colloids.md", "Stage 2-2", "溶液の性質・浸透圧・コロイド", "theoretical"),
    ("theoretical/04_thermochemistry_enthalpy.md", "Stage 2-3", "化学反応とエネルギー（新課程 ΔH）", "theoretical"),
    ("theoretical/05_reaction_rate_equilibrium.md", "Stage 3-1", "反応速度・化学平衡・緩衝液・溶解度積", "theoretical"),
    ("theoretical/06_acids_bases_redox_electrochem.md", "Stage 3-2", "酸塩基・酸化還元・電池・電気分解", "theoretical"),
    ("inorganic/01_nonmetals_halogens_chalcogens.md", "Stage 4-1", "非金属①（H・希ガス・ハロゲン・O・S）", "inorganic"),
    ("inorganic/02_nonmetals_nitrogen_carbon_silicon.md", "Stage 4-2", "非金属②（N・P・C・Si・気体製法）", "inorganic"),
    ("inorganic/03_typical_metals.md", "Stage 4-3", "典型金属（アルカリ・アルカリ土類・両性）", "inorganic"),
    ("inorganic/04_transition_metals.md", "Stage 4-4", "遷移金属と錯イオン（Fe・Cu・Ag・Cr・Mn）", "inorganic"),
    ("inorganic/05_precipitation_qualitative.md", "Stage 4-5", "イオンの系統分離・沈殿・炎色反応", "inorganic"),
    ("inorganic/06_industrial_processes.md", "Stage 4-6", "工業的製法と金属製錬の総整理", "inorganic"),
    ("organic/03_aliphatic_oxygen.md", "Stage 5-1", "酸素を含む脂肪族（アルコール〜油脂・セッケン）", "organic"),
    ("organic/04_aromatic_compounds.md", "Stage 5-2", "芳香族化合物（配向性・サリチル酸・5成分分離）", "organic"),
    ("organic/05_saccharides.md", "Stage 5-3", "天然高分子① 糖類（単糖・二糖・多糖）", "organic"),
    ("organic/06_amino_acids_proteins.md", "Stage 5-4", "天然高分子② アミノ酸・タンパク質・核酸", "organic"),
    ("organic/07_synthetic_polymers.md", "Stage 5-5", "合成高分子（樹脂・繊維・ゴム・機能性・イオン交換）", "organic"),
    ("09_cross_domain_synthesis.md", "Stage 6-1", "3分野貫通「最強のWhy」＆難関大融合思考20選", "core"),
    ("theoretical/07_theoretical_cheatsheet.md", "Stage 6-2", "理論化学 横断チートシート", "theoretical"),
    ("inorganic/07_inorganic_cheatsheet.md", "Stage 6-3", "無機化学 横断チートシート", "inorganic"),
    ("organic/08_quick_reference_cheatsheet.md", "Stage 6-4", "有機化学 横断チートシート", "organic"),
]

def main():
    index = []
    for path, stage, title, _ in ORDERED_PAGES:
        full = os.path.join(BASE, path)
        with open(full, "r", encoding="utf-8") as f:
            text = f.read()
        headings = [re.sub(r"^#+\s*", "", line).strip() for line in text.splitlines() if re.match(r"^#{1,3}\s+", line)]
        bolds = list(dict.fromkeys(re.findall(r"\*\*([^*]{2,30})\*\*", text)))
        keywords = " ".join(bolds[:80])
        index.append({
            "p": path,
            "s": stage,
            "t": title,
            "h": headings[:24],
            "k": keywords[:900],
        })

    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(index, f, ensure_ascii=False, separators=(",", ":"))
    print(f"Slim search index built: {len(index)} pages -> {os.path.getsize(OUT)} bytes")

if __name__ == "__main__":
    main()
