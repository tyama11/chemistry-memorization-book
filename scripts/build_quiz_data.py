#!/usr/bin/env python3
import json
import os
import random
import re

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(BASE, "data", "quiz_data.json")
random.seed(42)

PAGES = [
    ("00_unified_principles.md", "core"),
    ("theoretical/01_atomic_structure_bonding.md", "theoretical"),
    ("theoretical/02_states_of_matter_gas.md", "theoretical"),
    ("theoretical/03_solutions_colloids.md", "theoretical"),
    ("theoretical/04_thermochemistry_enthalpy.md", "theoretical"),
    ("theoretical/05_reaction_rate_equilibrium.md", "theoretical"),
    ("theoretical/06_acids_bases_redox_electrochem.md", "theoretical"),
    ("theoretical/07_theoretical_cheatsheet.md", "theoretical"),
    ("inorganic/01_nonmetals_halogens_chalcogens.md", "inorganic"),
    ("inorganic/02_nonmetals_nitrogen_carbon_silicon.md", "inorganic"),
    ("inorganic/03_typical_metals.md", "inorganic"),
    ("inorganic/04_transition_metals.md", "inorganic"),
    ("inorganic/05_precipitation_qualitative.md", "inorganic"),
    ("inorganic/06_industrial_processes.md", "inorganic"),
    ("inorganic/07_inorganic_cheatsheet.md", "inorganic"),
    ("organic/01_basic_isomers_analysis.md", "organic"),
    ("organic/02_aliphatic_hydrocarbons.md", "organic"),
    ("organic/03_aliphatic_oxygen.md", "organic"),
    ("organic/04_aromatic_compounds.md", "organic"),
    ("organic/05_saccharides.md", "organic"),
    ("organic/06_amino_acids_proteins.md", "organic"),
    ("organic/07_synthetic_polymers.md", "organic"),
    ("organic/08_quick_reference_cheatsheet.md", "organic"),
    ("09_cross_domain_synthesis.md", "core"),
]

# Comprehensive confusable chemistry groups (values/terms/formulas/math expressions)
CONFUSABLE_GROUPS = [
    # Crystal lattice & geometry
    [r"\frac{\sqrt{3}}{4}a", r"\frac{\sqrt{2}}{4}a", r"\frac{\sqrt{3}}{2}a", r"\frac{\sqrt{2}}{2}a", r"\frac{1}{2}a"],
    [r"\dfrac{\sqrt{3}}{4}a", r"\dfrac{\sqrt{2}}{4}a", r"\dfrac{\sqrt{3}}{2}a", r"\dfrac{\sqrt{2}}{2}a", r"\dfrac{1}{2}a"],
    ["体心立方格子", "面心立方格子", "六方最密構造", "ダイヤモンド型"],
    ["NaCl型", "CsCl型", "ZnS型"],
    ["正四面体", "正方形", "直線形", "折れ線形", "三角錐形", "正八面体"],
    ["109.5°", "120°", "180°", "90°", "107°", "104.5°"],
    ["イオン結晶", "共有結合の結晶", "分子結晶", "金属結晶"],
    ["イオン結合", "共有結合", "金属結合", "配位結合", "水素結合"],
    # Temperature & conditions
    ["130〜140℃", "160〜170℃", "50〜60℃", "0〜5℃"],
    ["高温・低圧", "低温・高圧", "高温・高圧", "低温・低圧"],
    ["左上がり", "右上がり"],
    ["大きくなる", "小さくなる", "変化しない"],
    ["増加する", "減少する", "変化しない"],
    ["高くなる", "低くなる", "変わらない"],
    ["右へ移動", "左へ移動", "移動しない"],
    ["発熱反応", "吸熱反応"],
    ["正（吸熱）", "負（発熱）"],
    ["負（発熱）", "正（吸熱）"],
    ["ΔH < 0", "ΔH > 0"],
    ["ΔH > 0", "ΔH < 0"],
    # Organic & Polymer
    ["分子間脱水", "分子内脱水", "脱水縮合", "加水分解"],
    ["α-グルコース", "β-グルコース", "β-フルクトース", "β-ガラクトース"],
    ["α-1,4", "β-1,4", "α-1,6", "α-1,2"],
    ["縮合重合", "付加重合", "付加縮合", "開環重合", "共重合"],
    ["熱可塑性樹脂", "熱硬化性樹脂"],
    ["シス形", "トランス形"],
    ["マルコフニコフ則", "ザイツェフ則", "ヘスの法則", "ヘンリーの法則", "ルシャトリエの原理"],
    ["o,p-配向性", "m-配向性"],
    ["銀鏡反応", "フェーリング反応", "ヨードホルム反応", "ビウレット反応", "キサントプロテイン反応", "ニンヒドリン反応"],
    ["マレイン酸", "フマル酸", "シュウ酸", "安息香酸", "サリチル酸"],
    ["スクロース", "マルトース", "セロビオース", "ラクトース", "トレハロース"],
    ["アミロース", "アミロペクチン", "グリコーゲン", "セルロース"],
    ["ナイロン66", "ナイロン6", "PET", "ビニロン", "アラミド繊維"],
    ["SBR", "NBR", "CR", "IR", "BR"],
    ["可逆反応", "不可逆反応"],
    ["還元性あり", "還元性なし"],
    ["陽イオン交換樹脂", "陰イオン交換樹脂"],
    ["水層", "エーテル層"],
    ["塩析", "凝析", "透析", "電気泳動"],
    ["親水コロイド", "疎水コロイド", "保護コロイド"],
    # Inorganic & Redox & Electrochem
    ["青紫色", "赤紫色", "赤褐色", "黄色", "橙赤色", "青白色", "淡緑色", "黄褐色"],
    ["白色沈殿", "黄色沈殿", "黒色沈殿", "赤褐色沈殿", "赤色沈殿", "青白色沈殿"],
    ["酸化剤", "還元剤"],
    ["陽極", "陰極", "正極", "負極"],
    ["強酸", "弱酸", "強塩基", "弱塩基"],
    ["酸性", "塩基性", "中性"],
    ["フェノールフタレイン", "メチルオレンジ", "BTB溶液"],
    ["共洗いする", "純水で洗うのみ"],
    ["水上置換", "上方置換", "下方置換"],
    ["濃硫酸", "希硫酸", "濃硝酸", "希硝酸", "濃塩酸", "濃リン酸"],
    ["ソーダ石灰", "塩化カルシウム", "十酸化四リン"],
    ["Cu₂O", "CuO", "Cu(OH)₂", "CuS"],
    ["NaHCO₃", "Na₂CO₃", "NaOH", "NaCl"],
    ["AgCl", "AgBr", "AgI", "Ag₂O", "PbCl₂"],
    ["Fe²⁺", "Fe³⁺", "Cu²⁺", "Ag⁺", "Zn²⁺", "Al³⁺"],
    ["KMnO₄", "K₂Cr₂O₇", "FeCl₃", "CuSO₄"],
    ["ハーバー・ボッシュ法", "オストワルト法", "接触法", "アンモニアソーダ法", "イオン交換膜法"],
    ["Fe₃O₄", "V₂O₅", "Pt-Rh", "Ni", "HgSO₄", "FeCl₃"],
    ["上層", "下層"],
    ["陽極（＋極）", "陰極（−極）"],
    ["陰極（−極）", "陽極（＋極）"],
    ["あり", "なし"],
    ["溶ける", "溶けない"],
    ["発生する", "発生しない"],
    ["沈殿する", "沈殿しない"],
    ["できる", "できない"],
    ["高い", "低い"],
    ["大きい", "小さい"],
    ["強い", "弱い"],
    ["多い", "少ない"],
    ["遅く", "速く"],
]

def clean_text(s):
    s = re.sub(r"\*\*(.+?)\*\*", r"\1", s)
    s = re.sub(r"`([^`]+)`", r"\1", s)
    s = re.sub(r"\s+", " ", s).strip()
    return s

def perturb_value(val, seed_offset=0):
    """Perturb a single value (number, formula, or chemistry term) while keeping its format."""
    cands = []
    # 1. Confusable group replacements
    for grp in CONFUSABLE_GROUPS:
        for term in grp:
            if term in val:
                others = [x for x in grp if x != term]
                for rep in others:
                    c = val.replace(term, rep, 1)
                    if c != val and c not in cands:
                        cands.append(c)
                break

    # 2. Coordination numbers / atom counts / small integers (e.g., 8個 -> 4個, 6個, 2個; 配位数 4 -> 6, 8, 12)
    num_matches = list(re.finditer(r"(?<![A-Za-z₀-₉\.\-])(\d+)(?!\.\d)", val))
    if num_matches:
        m = num_matches[0]
        n = int(m.group(1))
        alt_nums = {
            1: [2, 3, 4],
            2: [1, 4, 6],
            3: [2, 4, 6],
            4: [2, 6, 8, 12],
            5: [3, 4, 6],
            6: [4, 8, 12],
            7: [5, 6, 8],
            8: [4, 6, 12, 2],
            12: [6, 8, 4],
        }.get(n, [max(1, n - 1), n + 1, n + 2, max(1, n * 2)])
        for an in alt_nums:
            if an != n:
                c = val[:m.start(1)] + str(an) + val[m.end(1):]
                if c != val and c not in cands:
                    cands.append(c)

    # 3. Subscript digit perturbation (e.g., H₂O -> H₂O₂, Cu₂O -> CuO)
    sub_map = {"₂": ["₃", ""], "₃": ["₂", "₄"], "₄": ["₃", "₂"]}
    for sub, reps in sub_map.items():
        if sub in val:
            for r in reps:
                c = val.replace(sub, r, 1)
                if c != val and c not in cands:
                    cands.append(c)

    # 4. Sign flip (+ <-> -, > <-> <)
    if "+" in val:
        cands.append(val.replace("+", "-", 1))
    elif "-" in val and not val.startswith("-"):
        cands.append(val.replace("-", "+", 1))
    if ">" in val:
        cands.append(val.replace(">", "<", 1))
    elif "<" in val:
        cands.append(val.replace("<", ">", 1))

    # Deduplicate
    seen = set()
    uniq = []
    for c in cands:
        if c != val and c not in seen:
            seen.add(c)
            uniq.append(c)
    return uniq

def make_structured_distractors(ans):
    """If answer has multiple labeled fields (e.g. 'A：x、B：y、C：z' or 'A：x ／ B：y'),
    strictly preserve the field labels and only mutate the values!"""
    # Strip trailing parenthetical note if very long only for splitting, or keep intact
    # Detect delimiter: '／' or '、' separating 'Label：Value' parts
    for delim in [" ／ ", "／", "、"]:
        parts = ans.split(delim)
        if len(parts) >= 2 and sum(1 for p in parts if "：" in p or ":" in p) >= 2:
            parsed = []
            for p in parts:
                m = re.match(r"^([^：:]+[：:]\s*)(.+)$", p)
                if m:
                    parsed.append((m.group(1), m.group(2)))
                else:
                    parsed.append(("", p))

            # Generate candidate mutations for each slot
            slot_alts = []
            for lbl, val in parsed:
                alts = perturb_value(val)
                slot_alts.append(alts[:4])

            results = []
            # Round-robin across all slots so every field (atom count, coord num, bond length...) gets mutated!
            for rank in range(2):
                for i in range(len(parsed)):
                    if rank < len(slot_alts[i]):
                        alt = slot_alts[i][rank]
                        new_parts = [lbl + (alt if j == i else val) for j, (lbl, val) in enumerate(parsed)]
                        cand = delim.join(new_parts)
                        if cand != ans and cand not in results:
                            results.append(cand)
            # Pairwise mutations if still < 5
            if len(results) < 5 and len(parsed) >= 2:
                for i in range(len(parsed)):
                    for k in range(i + 1, len(parsed)):
                        if slot_alts[i] and slot_alts[k]:
                            new_parts = []
                            for j, (lbl, val) in enumerate(parsed):
                                if j == i: new_parts.append(lbl + slot_alts[i][0])
                                elif j == k: new_parts.append(lbl + slot_alts[k][0])
                                else: new_parts.append(lbl + val)
                            cand = delim.join(new_parts)
                            if cand != ans and cand not in results:
                                results.append(cand)
            # Swap values between two slots if still < 4 (great tricky distractor!)
            if len(results) < 4 and len(parsed) >= 2:
                for i in range(len(parsed)):
                    for k in range(i + 1, len(parsed)):
                        if parsed[i][1] != parsed[k][1]:
                            new_parts = [lbl + (parsed[k][1] if j == i else (parsed[i][1] if j == k else val))
                                         for j, (lbl, val) in enumerate(parsed)]
                            cand = delim.join(new_parts)
                            if cand != ans and cand not in results:
                                results.append(cand)
            if len(results) >= 3:
                return results[:5]
    return None

def classify_answer(ans):
    if "：" in ans or ":" in ans:
        return "labeled"
    if ans.startswith("$") and ans.endswith("$"):
        return "math_expr"
    if re.search(r"\d+\s*(?:℃|°|%|倍|個|本|種|通り|mol|Pa|L)", ans) and len(ans) < 35:
        return "num_cond"
    if re.search(r"→|⇄|\\to|\\rightleftharpoons|=", ans):
        return "formula_eq"
    if re.search(r"色|沈殿|白濁|脱色|無色", ans) and len(ans) < 40:
        return "color_precip"
    if len(ans) >= 36:
        return "explanation"
    if re.search(r"[A-Z][a-z]?(?:[₀-₉0-9]|⁺|⁻)", ans):
        return "chem_formula"
    return "term"

def char_bigrams(s):
    s = re.sub(r"\s+", "", s)
    return set(s[i:i+2] for i in range(max(1, len(s) - 1)))

def similarity(a, b):
    ba, bb = char_bigrams(a), char_bigrams(b)
    if not ba or not bb:
        return 0.0
    # Strong length-matching penalty so short answers NEVER get paired with long prose sentences
    len_ratio = min(len(a), len(b)) / max(len(a), len(b), 1)
    return (len(ba & bb) / len(ba | bb)) * 0.55 + len_ratio * 0.45

def extract_qa_blocks(md_text):
    sections = []
    lv_matches = list(re.finditer(r"^##\s+(?:🔵\s*Lv1|🟢\s*Lv2|🔴\s*Lv3).*$", md_text, re.M))
    if lv_matches:
        for i, m in enumerate(lv_matches):
            head = m.group(0)
            lv = "lv1" if "Lv1" in head else ("lv2" if "Lv2" in head else "lv3")
            start = m.start()
            end = lv_matches[i+1].start() if i + 1 < len(lv_matches) else len(md_text)
            sections.append((lv, md_text[start:end]))
    else:
        sections.append(("all", md_text))

    items = []
    for lv, sec in sections:
        per_q = list(re.finditer(r"(?:\*\*)?Q\d+[\.．](?:\*\*)?\s*([^\n]+)\n+<details[^>]*>\s*<summary>.*?</summary>(.*?)</details>", sec, re.S))
        if per_q:
            for m in per_q:
                q_txt, a_txt = clean_text(m.group(1)), clean_text(m.group(2))
                if q_txt and a_txt:
                    items.append({"type": "qa", "lv": lv, "q": q_txt, "a": a_txt})
            continue

        for m_det in re.finditer(r"<details[^>]*>\s*<summary>.*?</summary>(.*?)</details>", sec, re.S):
            ans_block = m_det.group(1)
            before = sec[:m_det.start()]
            m_h = list(re.finditer(r"^###\s+.*$", before, re.M))
            q_block = before[m_h[-1].start():] if m_h else before

            questions, answers = {}, {}
            for line in q_block.splitlines():
                mq = re.match(r"^\s*(?:Q)?(\d+)[\.．]\s+(.+)$", line)
                if mq:
                    questions[int(mq.group(1))] = clean_text(mq.group(2))
            for line in ans_block.splitlines():
                ma = re.match(r"^\s*(?:Q|A)?(\d+)[\.．]\s+(.+)$", line)
                if ma:
                    answers[int(ma.group(1))] = clean_text(ma.group(2))

            for num in sorted(questions.keys()):
                if num in answers:
                    items.append({"type": "qa", "lv": lv, "q": questions[num], "a": answers[num]})
    return items

def extract_diagram_questions(md_text):
    lv_positions = [(m.start(), "lv1" if "Lv1" in m.group(0) else ("lv2" if "Lv2" in m.group(0) else "lv3"))
                    for m in re.finditer(r"^##\s+(?:🔵\s*Lv1|🟢\s*Lv2|🔴\s*Lv3).*$", md_text, re.M)]

    def lv_at(pos):
        cur = "all"
        for p, lv in lv_positions:
            if p <= pos:
                cur = lv
        return cur

    d_questions = []
    for m in re.finditer(r"```mermaid\r?\n([\s\S]*?)```", md_text):
        code = m.group(1).strip()
        lv = lv_at(m.start())
        node_defs = []
        for nm in re.finditer(r'(?<!subgraph\s)\b([A-Za-z][A-Za-z0-9_]*)\["([^"\n]{2,28})"\]', code):
            nid, label = nm.group(1), nm.group(2).strip()
            if label in (" ", "") or nid in ("Base", "Start", "Root"):
                continue
            if not any(x[0] == nid for x in node_defs):
                node_defs.append((nid, label, nm.group(0)))

        if len(node_defs) < 4:
            continue

        all_labels = [x[1] for x in node_defs]
        picks = node_defs[:3] if len(node_defs) <= 5 else [node_defs[1], node_defs[len(node_defs)//2], node_defs[-1]]
        for nid, label, full_match in picks:
            masked_code = code.replace(full_match, f'{nid}["❓ ここは？"]', 1)
            masked_code += f"\n    style {nid} fill:#ffedd5,stroke:#ea580c,stroke-width:3px,color:#c2410c"
            other_labels = [l for l in all_labels if l != label]
            d_questions.append({
                "type": "diagram",
                "lv": lv,
                "q": "図のオレンジ色の空欄【 ❓ ここは？ 】に当てはまる語句・物質を選べ。",
                "a": label,
                "diagram": masked_code,
                "sameDiagramDistractors": other_labels[:6],
            })
    return d_questions

raw_db = {}
all_answers_by_domain_cat = {}
all_answers_by_cat = {}

for path, domain in PAGES:
    full = os.path.join(BASE, path)
    with open(full, "r", encoding="utf-8") as f:
        md = f.read()
    qa_items = extract_qa_blocks(md)
    diag_items = [] if path == "00_unified_principles.md" else extract_diagram_questions(md)
    combined = qa_items + diag_items
    raw_db[path] = {"domain": domain, "questions": combined}
    for it in combined:
        cat = classify_answer(it["a"])
        it["_cat"] = cat
        all_answers_by_domain_cat.setdefault((domain, cat), set()).add(it["a"])
        all_answers_by_cat.setdefault(cat, set()).add(it["a"])

final_db = {}
total_qa = 0
total_diag = 0
structured_count = 0

for path, data in raw_db.items():
    domain = data["domain"]
    qs_out = []
    for it in data["questions"]:
        ans = it["a"]
        cat = it["_cat"]
        cands = []

        # Priority 0: Structured multi-field answer ('A：x、B：y、C：z') -> strictly preserve labels!
        if it["type"] == "qa":
            struct_d = make_structured_distractors(ans)
            if struct_d:
                cands = struct_d
                structured_count += 1

        # Priority 1: Direct value perturbation (keeps exact answer structure!)
        if len(cands) < 3:
            for p in perturb_value(ans):
                if p != ans and p not in cands:
                    cands.append(p)

        # Priority 2: For diagram questions, sibling nodes from same diagram
        if it["type"] == "diagram":
            for sd in it.get("sameDiagramDistractors", []):
                if sd != ans and sd not in cands:
                    cands.append(sd)

        # Priority 3: Same domain + same category + compatible length (never mix prose with short terms!)
        if len(cands) < 5:
            pool = list(all_answers_by_domain_cat.get((domain, cat), set()) - {ans})
            if len(pool) < 8:
                pool = list(all_answers_by_cat.get(cat, set()) - {ans})
            # Filter out extreme length mismatches
            max_len = max(24, int(len(ans) * 2.2))
            min_len = min(len(ans), max(1, int(len(ans) * 0.4)))
            compat = [x for x in pool if min_len <= len(x) <= max_len]
            if len(compat) >= 4:
                pool = compat
            pool.sort(key=lambda x: similarity(ans, x), reverse=True)
            for p in pool[:8]:
                if p not in cands:
                    cands.append(p)

        out_item = {
            "type": it["type"],
            "lv": it["lv"],
            "q": it["q"],
            "a": ans,
            "d": cands[:5],
        }
        if it["type"] == "diagram":
            out_item["diagram"] = it["diagram"]
            total_diag += 1
        else:
            total_qa += 1
        qs_out.append(out_item)

    final_db[path] = {"domain": domain, "questions": qs_out}

with open(OUT, "w", encoding="utf-8") as f:
    json.dump(final_db, f, ensure_ascii=False, separators=(",", ":"))

print(f"Built format-matched quiz DB: {total_qa} Q&A ({structured_count} multi-field structured) + {total_diag} diagram = {total_qa + total_diag} total")
