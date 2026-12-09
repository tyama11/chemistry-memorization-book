import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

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
      if (/(?:\\,|\\ |\\text\{\s*\})\^\s*\\circ/.test(block)) {
        errors.push(`${rel}: KaTeXエラーを起こす \\,^\\circ 記法が残存: ${block}`);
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

test("6. 全24章のクイズデータ(quiz_data.json)が揃い、図穴埋め＆類似ダミーを含み、かんたんモードが存在しないこと", () => {
  const db = JSON.parse(fs.readFileSync(path.join(ROOT, "data/quiz_data.json"), "utf8"));
  const keys = Object.keys(db);
  assert.equal(keys.length, 24, `24章分のクイズがあること（現在 ${keys.length} 章）`);
  let total = 0;
  let diagCount = 0;
  for (const [k, v] of Object.entries(db)) {
    assert.ok(Array.isArray(v.questions) && v.questions.length >= 5, `${k} の問題数が少なすぎます: ${v.questions?.length}`);
    for (const q of v.questions) {
      assert.ok(Array.isArray(q.d) && q.d.length >= 3, `${k} の問題に十分な類似ダミーがありません`);
      if (q.type === "diagram") {
        assert.ok(q.diagram && q.diagram.includes("❓"), `${k} の図問題に空欄マーカーがありません`);
        diagCount += 1;
      }
    }
    total += v.questions.length;
  }
  assert.ok(total >= 800, `総問題数が800問以上あること（現在 ${total} 問）`);
  assert.ok(diagCount >= 150, `図穴埋め問題が150問以上あること（現在 ${diagCount} 問）`);
  const p0Diag = db["00_unified_principles.md"].questions.filter(q => q.type === "diagram");
  assert.equal(p0Diag.length, 0, "5大統一原理のマップ問題は削除されていること");
  const rawQuizJson = fs.readFileSync(path.join(ROOT, "data/quiz_data.json"), "utf8");
  assert.equal(/(?:\\,|\\ |\\text\{\s*\})\^\s*\\circ/.test(rawQuizJson), false, "quiz_data.jsonにKaTeXエラー記法が残っています");

  // Verify multi-field questions preserve all field labels in distractors (no prose mismatch)
  const diamondQ = db["theoretical/01_atomic_structure_bonding.md"].questions.find(q => q.q.includes("ダイヤモンド型結晶") && q.q.includes("結合距離"));
  assert.ok(diamondQ, "ダイヤモンド型結晶の問題が見つかりません");
  for (const d of diamondQ.d.slice(0, 3)) {
    assert.ok(d.includes("原子数：") && d.includes("配位数：") && d.includes("結合距離："), `構造が崩れたダミー: ${d}`);
  }

  const quizJs = fs.readFileSync(path.join(ROOT, "quiz.js"), "utf8");
  assert.equal(quizJs.includes("かんたん"), false, "「かんたん」モードは除外する仕様です");
  assert.equal(quizJs.includes("ふつう"), true, "「ふつう」モードが存在すること");
  assert.equal(quizJs.includes("おに"), true, "「おに」モードが存在すること");
});

test("7. index.html / app.js / quiz.js の主要DOM ID とキャッシュバージョン・高速化要件が満たされていること", () => {
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  const css = fs.readFileSync(path.join(ROOT, "style.css"), "utf8");
  const appJs = fs.readFileSync(path.join(ROOT, "app.js"), "utf8");
  for (const id of ["floating-quiz-btn", "open-quiz-btn", "progress-summary", "nav-tree", "markdown-body", "toc-list"]) {
    assert.ok(html.includes(`id="${id}"`), `index.html に id="${id}" が存在しません`);
  }
  assert.match(html, /style\.css\?v=8/);
  assert.match(html, /quiz\.js\?v=8/);
  assert.match(html, /app\.js\?v=8/);
  assert.equal(appJs.includes("setupEndOfChapterReaction"), true, "読了リアクションが実装されていません");
  assert.equal(css.includes("backdrop-filter"), false, "重い backdrop-filter が残っています");
  assert.equal(css.includes("content-visibility: auto"), true, "content-visibility: auto が設定されていません");
  assert.equal(appJs.includes("renderedCache"), true, "レンダリング済みHTMLキャッシュがありません");
  assert.equal(appJs.includes("IntersectionObserver"), true, "Mermaidの遅延描画(IntersectionObserver)がありません");
  const idxSize = fs.statSync(path.join(ROOT, "data/search_index.json")).size;
  assert.ok(idxSize < 100 * 1024, `search_index.json が大きすぎます: ${idxSize} bytes`);

  const readme = fs.readFileSync(path.join(ROOT, "README.md"), "utf8");
  const quizJs = fs.readFileSync(path.join(ROOT, "quiz.js"), "utf8");
  assert.equal(readme.includes("優秀な高校生"), false, "不要な対象者表現が残っています");
  assert.equal(html.includes("優秀な高校生"), false, "index.htmlに不要な対象者表現が残っています");
  assert.equal(quizJs.includes("CHEATSHEET_MAP"), true, "章別テストと暗記チートシートの連携がありません");
});
