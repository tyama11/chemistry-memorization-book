import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const ROOT = "/Users/tyam/.gemini/antigravity/scratch/chemistry-memorization-book";

function getAllMarkdownFiles() {
  const files = [
    path.join(ROOT, "README.md"),
    path.join(ROOT, "00_unified_principles.md"),
    path.join(ROOT, "09_cross_domain_synthesis.md"),
  ];
  for (const dir of ["theoretical", "inorganic", "organic"]) {
    const fullDir = path.join(ROOT, dir);
    for (const f of fs.readdirSync(fullDir).sort()) {
      if (f.endsWith(".md")) files.push(path.join(fullDir, f));
    }
  }
  return files;
}

// Same math protection regex as app.js
function protectMath(src) {
  const mathBlocks = [];
  const codeSlots = [];
  let s = src.replace(/```[\s\S]*?```|`[^`\n]+`/g, (m) => {
    const idx = codeSlots.length;
    codeSlots.push(m);
    return `@@CODE_SLOT_${idx}@@`;
  });
  s = s.replace(/\$\$([\s\S]+?)\$\$/g, (m) => {
    const idx = mathBlocks.length;
    mathBlocks.push(m);
    return `@@MATH_SLOT_${idx}@@`;
  });
  s = s.replace(/(?<!\\)\$(?!\$)([^$\n]+?)(?<!\\)\$/g, (m) => {
    const idx = mathBlocks.length;
    mathBlocks.push(m);
    return `@@MATH_SLOT_${idx}@@`;
  });
  s = s.replace(/@@CODE_SLOT_(\d+)@@/g, (_, i) => codeSlots[Number(i)]);
  return { protectedText: s, mathBlocks };
}

test("1. 全25Markdownファイルに閉じ忘れの $ / $$ や数式保護漏れがないこと", () => {
  const files = getAllMarkdownFiles();
  assert.equal(files.length, 25);

  const errors = [];
  for (const file of files) {
    const rel = path.relative(ROOT, file);
    const md = fs.readFileSync(file, "utf8");
    const { protectedText, mathBlocks } = protectMath(md);

    // After protecting all valid $$...$$ and $...$, no unescaped raw $ should remain outside code blocks
    const withoutCode = protectedText.replace(/```[\s\S]*?```|`[^`\n]+`/g, "");
    const leftoverDollars = withoutCode.match(/(?<!\\)\$/g);
    if (leftoverDollars && leftoverDollars.length > 0) {
      errors.push(`${rel}: 未閉じの '$' が ${leftoverDollars.length} 個検出されました`);
    }

    // Ensure math blocks with underscores are actually captured (not broken into raw text)
    for (const block of mathBlocks) {
      if (block.includes("<em>") || block.includes("</em>")) {
        errors.push(`${rel}: 数式内に <em> タグが混入: ${block.slice(0, 50)}`);
      }
    }
  }
  assert.deepEqual(errors, [], `数式・Markdown整合性エラー:\n${errors.join("\n")}`);
});

test("2. organic/05_saccharides.md の二糖・多糖の数式が protectMath で完全保護されること", () => {
  const md = fs.readFileSync(path.join(ROOT, "organic/05_saccharides.md"), "utf8");
  const { protectedText, mathBlocks } = protectMath(md);
  // Check that C_6H_{12}O_6 formula is inside mathBlocks, not left in protectedText
  const foundFormula = mathBlocks.some((b) => b.includes("C") && b.includes("12") && b.includes("_"));
  assert.equal(foundFormula, true, "第5章の化学式LaTeXが数式スロットとして保護されていません");
  assert.equal(protectedText.includes("\\text{C}_6"), false, "生の \\text{C}_6 が保護されず露出しています");
});

test("3. 全構造式SVGの描画文字サイズが小さくなりすぎていないこと（実効13px以上）", () => {
  const imgDir = path.join(ROOT, "organic/images");
  const svgs = fs.readdirSync(imgDir).filter((f) => f.endsWith(".svg")).sort();
  assert.ok(svgs.length >= 10, `構造式SVGが10枚以上あること（現在 ${svgs.length} 枚）`);

  const CONTAINER_WIDTH = 760; // Standard article column width in px
  const MIN_EFFECTIVE_PX = 13.0;
  const tooSmall = [];

  for (const svgName of svgs) {
    const content = fs.readFileSync(path.join(imgDir, svgName), "utf8");
    const vbMatch = content.match(/viewBox="0 0 (\d+(?:\.\d+)?) (\d+(?:\.\d+)?)"/);
    assert.ok(vbMatch, `${svgName}: viewBox が見つかりません`);
    const vbWidth = Number(vbMatch[1]);
    const scale = Math.min(1, CONTAINER_WIDTH / vbWidth);

    const fontMatches = [...content.matchAll(/font-size="(\d+(?:\.\d+)?)"/g)];
    assert.ok(fontMatches.length > 0, `${svgName}: <text> 要素がありません`);
    for (const m of fontMatches) {
      const rawSize = Number(m[1]);
      const effSize = rawSize * scale;
      if (effSize < MIN_EFFECTIVE_PX) {
        tooSmall.push(`${svgName}: font-size=${rawSize} (実効 ${effSize.toFixed(1)}px < ${MIN_EFFECTIVE_PX}px)`);
      }
    }
  }
  assert.deepEqual(tooSmall, [], `文字が小さすぎるSVGがあります:\n${tooSmall.join("\n")}`);
});

test("4. Mermaid図の文字が縮小されすぎない設定になっていること", () => {
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  const css = fs.readFileSync(path.join(ROOT, "style.css"), "utf8");
  assert.match(html, /useMaxWidth:\s*false/, "Mermaid の useMaxWidth: false が設定されていません（極小縮小の原因）");
  assert.match(html, /fontSize:\s*'1[456]px'/, "Mermaid の fontSize が 14px 以上に設定されていません");
  assert.match(css, /\.mermaid svg\s*\{[^}]*max-width:\s*none/, "CSSで .mermaid svg の max-width: none が設定されていません");
});

test("5. 全25ファイルの相対リンク・画像リンクにリンク切れがないこと", () => {
  const files = getAllMarkdownFiles();
  const broken = [];
  for (const file of files) {
    const rel = path.relative(ROOT, file);
    const md = fs.readFileSync(file, "utf8").replace(/```[\s\S]*?```|`[^`\n]+`/g, "");
    const links = [...md.matchAll(/!?\[[^\]]*\]\(([^)]+)\)/g)];
    for (const m of links) {
      const target = m[1].split("#")[0];
      if (!target || target.startsWith("http://") || target.startsWith("https://")) continue;
      const resolved = path.resolve(path.dirname(file), target);
      if (!fs.existsSync(resolved)) {
        broken.push(`${rel} -> ${target}`);
      }
    }
  }
  assert.deepEqual(broken, [], `リンク切れが検出されました:\n${broken.join("\n")}`);
});
