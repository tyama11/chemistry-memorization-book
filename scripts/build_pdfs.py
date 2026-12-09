#!/usr/bin/env python3
"""Build all 4 A4 textbook PDFs from latest Markdown + SVG assets via Pandoc & headless Chrome."""
import glob
import html
import os
import re
import shutil
import subprocess
import tempfile

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(BASE_DIR, "pdf")
os.makedirs(OUT_DIR, exist_ok=True)

def find_chrome():
    candidates = [
        shutil.which("google-chrome"),
        shutil.which("google-chrome-stable"),
        shutil.which("chromium"),
        shutil.which("chromium-browser"),
        "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    ]
    for c in candidates:
        if c and os.path.exists(c):
            return c
    raise RuntimeError("Chrome/Chromium binary not found")

HTML_TEMPLATE = """<!DOCTYPE html>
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
<script type="module">
  import mermaid from 'https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs';
  mermaid.initialize({{
    startOnLoad: true,
    theme: 'default',
    themeVariables: {{ fontSize: '14px' }},
    flowchart: {{ useMaxWidth: true, htmlLabels: true }}
  }});
</script>
<style>
  @page {{ size: A4; margin: 15mm 14mm 16mm 14mm; }}
  body {{ font-family: "Noto Sans CJK JP", "Hiragino Sans", "Noto Sans JP", sans-serif; font-size: 9.8pt; line-height: 1.65; color: #1f2937; max-width: 100%; }}
  .cover {{ text-align: center; padding: 80px 24px 60px; border: 2px solid #2563eb; border-radius: 14px; background: #f8fafc; margin-bottom: 24px; page-break-after: always; }}
  .cover h1 {{ font-size: 23pt; color: #1e3a8a; border: none; margin-bottom: 12px; }}
  .cover p {{ font-size: 11.5pt; color: #475569; }}
  .chapter {{ page-break-before: always; }}
  .chapter:first-of-type {{ page-break-before: auto; }}
  h1 {{ font-size: 17.5pt; color: #1e3a8a; border-bottom: 3px solid #2563eb; padding-bottom: 6px; margin-top: 0; }}
  h2 {{ font-size: 13.5pt; color: #0f172a; background: #eff6ff; border-left: 5px solid #2563eb; padding: 6px 10px; margin-top: 20px; page-break-after: avoid; }}
  h3 {{ font-size: 11.5pt; color: #1e40af; border-bottom: 1px solid #cbd5e1; padding-bottom: 3px; margin-top: 16px; page-break-after: avoid; }}
  h4 {{ font-size: 10.5pt; color: #334155; margin-top: 12px; page-break-after: avoid; }}
  table {{ width: 100%; border-collapse: collapse; margin: 10px 0 16px; font-size: 8.8pt; page-break-inside: auto; }}
  tr {{ page-break-inside: avoid; }}
  th {{ background: #e2e8f0; color: #0f172a; font-weight: 700; text-align: left; padding: 6px 8px; border: 1px solid #94a3b8; }}
  td {{ padding: 5px 8px; border: 1px solid #cbd5e1; vertical-align: top; }}
  tr:nth-child(even) td {{ background: #f8fafc; }}
  blockquote {{ margin: 10px 0; padding: 8px 12px; background: #fefce8; border-left: 4px solid #eab308; border-radius: 4px; font-size: 9.2pt; page-break-inside: avoid; }}
  code {{ font-family: "SFMono-Regular", Consolas, monospace; background: #f1f5f9; padding: 1px 4px; border-radius: 3px; font-size: 0.9em; }}
  img {{ max-width: 96%; height: auto; display: block; margin: 12px auto; border: 1px solid #cbd5e1; border-radius: 8px; padding: 6px; background: #fff; page-break-inside: avoid; }}
  .mermaid {{ text-align: center; margin: 14px 0; page-break-inside: avoid; }}
  details {{ margin: 10px 0 16px; padding: 8px 12px; background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 9.2pt; }}
  summary {{ font-weight: 700; color: #1e40af; margin-bottom: 6px; }}
  hr {{ border: none; border-top: 1px solid #cbd5e1; margin: 14px 0; }}
</style>
</head>
<body>
<div class="cover">
  <h1>{title}</h1>
  <p>{subtitle}</p>
  <p style="margin-top: 28px; font-size: 9.8pt; color: #64748b;">Unified Chemistry ｜ 新課程（ΔH・高分子統合）対応 ｜ Lv1・Lv2・Lv3</p>
</div>
{body}
</body>
</html>
"""

BOOKS = [
    (
        "core",
        "00_序章・融合思考編_5大統一原理と最強のWhy.pdf",
        "序章・融合思考編（5大統一原理 ＆ 最強のWhy 20選）",
        "理論・無機・有機を貫通する5つの統一原理と3分野横断思考",
        [os.path.join(BASE_DIR, "00_unified_principles.md"), os.path.join(BASE_DIR, "09_cross_domain_synthesis.md")],
    ),
    (
        "theoretical",
        "01_理論化学編_Lv1-Lv3.pdf",
        "理論化学編（Lv1〜Lv3）",
        "原子構造・気体・溶液・新課程エンタルピーΔH・平衡・電気化学・横断チートシート",
        sorted(glob.glob(os.path.join(BASE_DIR, "theoretical", "*.md"))),
    ),
    (
        "inorganic",
        "02_無機化学編_Lv1-Lv3.pdf",
        "無機化学編（Lv1〜Lv3）",
        "非金属・典型金属・遷移金属・系統分離・6大工業製法・横断チートシート",
        sorted(glob.glob(os.path.join(BASE_DIR, "inorganic", "*.md"))),
    ),
    (
        "organic",
        "03_有機化学編_Lv1-Lv3.pdf",
        "有機化学編（Lv1〜Lv3・構造式図解入り）",
        "異性体・脂肪族・芳香族・糖類・アミノ酸・合成高分子・横断チートシート",
        sorted(glob.glob(os.path.join(BASE_DIR, "organic", "*.md"))),
    ),
]

def clean_markdown(md_text, md_dir):
    cleaned = []
    for line in md_text.splitlines():
        if re.match(r"^\s*\[←.*\]\(.*\)\s*(\|.*)?$", line) or re.match(r"^\s*\[目次へ戻る\]\(\.\./README\.md\).*$", line):
            continue
        cleaned.append(line)
    text = re.sub(r"<details>", "<details open>", "\n".join(cleaned))
    def repl_img(m):
        alt, rel = m.group(1), m.group(2)
        if rel.startswith(("http://", "https://", "file://")):
            return m.group(0)
        return f"![{alt}](file://{os.path.abspath(os.path.join(md_dir, rel))})"
    return re.sub(r"!\[([^\]]*)\]\(([^)]+)\)", repl_img, text)

def main():
    chrome = find_chrome()
    with tempfile.TemporaryDirectory() as tmpdir:
        for key, pdf_name, title, subtitle, md_files in BOOKS:
            chapters_html = []
            for f in md_files:
                with open(f, "r", encoding="utf-8") as fp:
                    md = clean_markdown(fp.read(), os.path.dirname(f))
                mermaid_blocks = []
                def repl_mermaid(m):
                    idx = len(mermaid_blocks)
                    mermaid_blocks.append(m.group(1).strip())
                    return f"\n\nMERMAID_PLACEHOLDER_{idx}\n\n"
                md_no_mermaid = re.sub(r"```mermaid\r?\n(.*?)```", repl_mermaid, md, flags=re.S)
                proc = subprocess.run(
                    ["pandoc", "--from=gfm+tex_math_dollars", "--to=html5"],
                    input=md_no_mermaid, text=True, capture_output=True, check=True,
                )
                ch_html = proc.stdout
                for idx, code in enumerate(mermaid_blocks):
                    div = f'<div class="mermaid">\n{html.escape(code)}\n</div>'
                    ch_html = ch_html.replace(f"<p>MERMAID_PLACEHOLDER_{idx}</p>", div).replace(f"MERMAID_PLACEHOLDER_{idx}", div)
                chapters_html.append(f'<section class="chapter">\n{ch_html}\n</section>')

            html_path = os.path.join(tmpdir, f"pdf_{key}.html")
            with open(html_path, "w", encoding="utf-8") as fp:
                fp.write(HTML_TEMPLATE.format(title=title, subtitle=subtitle, body="\n".join(chapters_html)))

            pdf_path = os.path.join(OUT_DIR, pdf_name)
            subprocess.run([
                chrome, "--headless", "--disable-gpu", "--no-sandbox",
                "--virtual-time-budget=12000",
                f"--print-to-pdf={pdf_path}",
                "--print-to-pdf-no-header",
                f"file://{html_path}",
            ], check=False)
            if not os.path.exists(pdf_path) or os.path.getsize(pdf_path) < 10000:
                raise RuntimeError(f"Failed to generate {pdf_path}")
            print(f"Generated {pdf_name} ({os.path.getsize(pdf_path)} bytes)")

if __name__ == "__main__":
    main()
