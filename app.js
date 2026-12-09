const STAGE_GROUPS = [
  {
    title: "序章：すべての土台",
    items: [
      { path: "README.md", badge: "表紙", title: "学習ガイド＆全体目次" },
      { path: "00_unified_principles.md", badge: "序章", title: "高校化学の5大統一原理" }
    ]
  },
  {
    title: "Stage 1：形と電子の偏り",
    items: [
      { path: "theoretical/01_atomic_structure_bonding.md", badge: "1-1", title: "原子構造・化学結合・結晶格子" },
      { path: "organic/01_basic_isomers_analysis.md", badge: "1-2", title: "異性体・立体化学・構造決定" },
      { path: "organic/02_aliphatic_hydrocarbons.md", badge: "1-3", title: "脂肪族炭化水素・マルコフニコフ則" }
    ]
  },
  {
    title: "Stage 2：状態・溶液・エネルギー",
    items: [
      { path: "theoretical/02_states_of_matter_gas.md", badge: "2-1", title: "状態変化・気体法則・実在気体" },
      { path: "theoretical/03_solutions_colloids.md", badge: "2-2", title: "溶液の性質・浸透圧・コロイド" },
      { path: "theoretical/04_thermochemistry_enthalpy.md", badge: "2-3", title: "反応エンタルピー ΔH・ヘスの法則" }
    ]
  },
  {
    title: "Stage 3：反応を動かす2大エンジン",
    items: [
      { path: "theoretical/05_reaction_rate_equilibrium.md", badge: "3-1", title: "反応速度・化学平衡・緩衝液・Ksp" },
      { path: "theoretical/06_acids_bases_redox_electrochem.md", badge: "3-2", title: "酸塩基・酸化還元・電池・電気分解" }
    ]
  },
  {
    title: "Stage 4：エンジンで無双する無機",
    items: [
      { path: "inorganic/01_nonmetals_halogens_chalcogens.md", badge: "4-1", title: "非金属①（H・希ガス・ハロゲン・O・S）" },
      { path: "inorganic/02_nonmetals_nitrogen_carbon_silicon.md", badge: "4-2", title: "非金属②（N・P・C・Si・気体製法）" },
      { path: "inorganic/03_typical_metals.md", badge: "4-3", title: "典型金属（アルカリ・アルカリ土類・両性）" },
      { path: "inorganic/04_transition_metals.md", badge: "4-4", title: "遷移金属と錯イオン（Fe・Cu・Ag・Cr・Mn）" },
      { path: "inorganic/05_precipitation_qualitative.md", badge: "4-5", title: "イオン系統分離・沈殿・炎色反応" },
      { path: "inorganic/06_industrial_processes.md", badge: "4-6", title: "工業的製法と金属製錬" }
    ]
  },
  {
    title: "Stage 5：エンジンで無双する有機",
    items: [
      { path: "organic/03_aliphatic_oxygen.md", badge: "5-1", title: "酸素を含む脂肪族・油脂・セッケン" },
      { path: "organic/04_aromatic_compounds.md", badge: "5-2", title: "芳香族化合物・配向性・5成分分離" },
      { path: "organic/05_saccharides.md", badge: "5-3", title: "天然高分子① 糖類" },
      { path: "organic/06_amino_acids_proteins.md", badge: "5-4", title: "天然高分子② アミノ酸・タンパク質" },
      { path: "organic/07_synthetic_polymers.md", badge: "5-5", title: "合成高分子・機能性・イオン交換" }
    ]
  },
  {
    title: "Stage 6：融合思考＆直前シート",
    items: [
      { path: "09_cross_domain_synthesis.md", badge: "6-1", title: "3分野貫通「最強のWhy」20選" },
      { path: "theoretical/07_theoretical_cheatsheet.md", badge: "6-2", title: "理論化学 横断チートシート" },
      { path: "inorganic/07_inorganic_cheatsheet.md", badge: "6-3", title: "無機化学 横断チートシート" },
      { path: "organic/08_quick_reference_cheatsheet.md", badge: "6-4", title: "有機化学 横断チートシート" }
    ]
  }
];

const DOMAIN_GROUPS = [
  {
    title: "🧠 統一原理・融合思考",
    items: [
      { path: "README.md", badge: "表紙", title: "学習ガイド＆全体目次" },
      { path: "00_unified_principles.md", badge: "序章", title: "高校化学の5大統一原理" },
      { path: "09_cross_domain_synthesis.md", badge: "融合", title: "3分野貫通「最強のWhy」20選" }
    ]
  },
  {
    title: "⚗️ 理論化学（全7章）",
    items: [
      { path: "theoretical/01_atomic_structure_bonding.md", badge: "理1", title: "原子構造・化学結合・結晶格子" },
      { path: "theoretical/02_states_of_matter_gas.md", badge: "理2", title: "状態変化・気体法則・実在気体" },
      { path: "theoretical/03_solutions_colloids.md", badge: "理3", title: "溶液の性質・浸透圧・コロイド" },
      { path: "theoretical/04_thermochemistry_enthalpy.md", badge: "理4", title: "反応エンタルピー ΔH・ヘスの法則" },
      { path: "theoretical/05_reaction_rate_equilibrium.md", badge: "理5", title: "反応速度・化学平衡・緩衝液・Ksp" },
      { path: "theoretical/06_acids_bases_redox_electrochem.md", badge: "理6", title: "酸塩基・酸化還元・電池・電気分解" },
      { path: "theoretical/07_theoretical_cheatsheet.md", badge: "付録", title: "理論化学 横断チートシート" }
    ]
  },
  {
    title: "🧪 無機化学（全7章）",
    items: [
      { path: "inorganic/01_nonmetals_halogens_chalcogens.md", badge: "無1", title: "非金属①（H・希ガス・ハロゲン・O・S）" },
      { path: "inorganic/02_nonmetals_nitrogen_carbon_silicon.md", badge: "無2", title: "非金属②（N・P・C・Si・気体製法）" },
      { path: "inorganic/03_typical_metals.md", badge: "無3", title: "典型金属（アルカリ・アルカリ土類・両性）" },
      { path: "inorganic/04_transition_metals.md", badge: "無4", title: "遷移金属と錯イオン" },
      { path: "inorganic/05_precipitation_qualitative.md", badge: "無5", title: "イオン系統分離・沈殿・炎色反応" },
      { path: "inorganic/06_industrial_processes.md", badge: "無6", title: "工業的製法と金属製錬" },
      { path: "inorganic/07_inorganic_cheatsheet.md", badge: "付録", title: "無機化学 横断チートシート" }
    ]
  },
  {
    title: "🧬 有機化学（全8章）",
    items: [
      { path: "organic/01_basic_isomers_analysis.md", badge: "有1", title: "異性体・立体化学・構造決定" },
      { path: "organic/02_aliphatic_hydrocarbons.md", badge: "有2", title: "脂肪族炭化水素・マルコフニコフ則" },
      { path: "organic/03_aliphatic_oxygen.md", badge: "有3", title: "酸素を含む脂肪族・油脂・セッケン" },
      { path: "organic/04_aromatic_compounds.md", badge: "有4", title: "芳香族化合物・配向性・5成分分離" },
      { path: "organic/05_saccharides.md", badge: "有5", title: "天然高分子① 糖類" },
      { path: "organic/06_amino_acids_proteins.md", badge: "有6", title: "天然高分子② アミノ酸・タンパク質" },
      { path: "organic/07_synthetic_polymers.md", badge: "有7", title: "合成高分子・機能性・イオン交換" },
      { path: "organic/08_quick_reference_cheatsheet.md", badge: "付録", title: "有機化学 横断チートシート" }
    ]
  }
];

let currentPath = "README.md";
let navMode = "stage";
let activeLevel = localStorage.getItem("uc_level") || "all";
let searchIndex = [];
let pageHistory = [];
const pageCache = new Map();

// Resolve relative markdown paths safely
function resolvePath(basePath, rel) {
  if (!rel || rel.startsWith("http://") || rel.startsWith("https://") || rel.startsWith("#")) return rel;
  const parts = basePath.split("/");
  parts.pop(); // remove filename
  for (const seg of rel.split("/")) {
    if (seg === "." || seg === "") continue;
    if (seg === "..") parts.pop();
    else parts.push(seg);
  }
  return parts.join("/");
}

function getChapterTitle(path) {
  for (const g of STAGE_GROUPS) {
    for (const it of g.items) {
      if (it.path === path) return it.title;
    }
  }
  return path;
}

function renderNav() {
  const tree = document.getElementById("nav-tree");
  const groups = navMode === "stage" ? STAGE_GROUPS : DOMAIN_GROUPS;
  const progress = window.UnifiedQuiz ? window.UnifiedQuiz.getProgress() : {};

  // Update overall progress summary (24 chapters excluding README.md)
  const summaryEl = document.getElementById("progress-summary");
  if (summaryEl) {
    const allChapters = STAGE_GROUPS.flatMap(g => g.items).filter(it => it.path !== "README.md");
    const clearedCount = allChapters.filter(it => progress[it.path]?.cleared).length;
    const pct = Math.round((clearedCount / allChapters.length) * 100);
    summaryEl.innerHTML = `
      <div class="prog-row"><span>✅ クリア進捗</span><strong>${clearedCount} / ${allChapters.length} 章 (${pct}%)</strong></div>
      <div class="prog-bar"><div class="prog-fill" style="width:${pct}%"></div></div>
    `;
  }

  tree.innerHTML = groups.map(g => `
    <div class="nav-group">
      <div class="nav-group-title">${g.title}</div>
      ${g.items.map(it => {
        const p = progress[it.path];
        const clearMark = p?.cleared ? `<span class="nav-clear-mark" title="クリア済み">✅</span>` : "";
        const oniMark = p?.bestOni > 0 ? `<span class="nav-oni-mark" title="おにベスト">👹${p.bestOni}</span>` : "";
        return `
        <a href="#${it.path}" class="nav-link ${it.path === currentPath ? "active" : ""} ${p?.cleared ? "is-cleared" : ""}" data-path="${it.path}">
          <span class="nav-badge">${it.badge}</span>
          <span class="nav-title-text">${it.title}</span>
          <span class="nav-marks">${clearMark}${oniMark}</span>
        </a>
      `;
      }).join("")}
    </div>
  `).join("");
}

function updateBreadcrumbs(path) {
  const bc = document.getElementById("breadcrumbs");
  let found = null;
  for (const g of STAGE_GROUPS) {
    for (const it of g.items) {
      if (it.path === path) found = { group: g.title, item: it };
    }
  }
  if (found) {
    bc.innerHTML = `<a href="#README.md">表紙</a> <span>›</span> <span>${found.group}</span> <span>›</span> <strong>${found.item.title}</strong>`;
  } else {
    bc.innerHTML = `<a href="#README.md">表紙</a> <span>›</span> <strong>${path}</strong>`;
  }
  const backBtn = document.getElementById("back-history-btn");
  backBtn.hidden = pageHistory.length < 2;

  const isQuizPage = path !== "README.md";
  const openQuizBtn = document.getElementById("open-quiz-btn");
  const floatQuizBtn = document.getElementById("floating-quiz-btn");
  if (openQuizBtn) openQuizBtn.hidden = !isQuizPage;
  if (floatQuizBtn) floatQuizBtn.hidden = !isQuizPage;
}

function applyLevelFilter() {
  document.querySelectorAll(".lv-btn").forEach(b => b.classList.toggle("active", b.dataset.lv === activeLevel));
  const sections = document.querySelectorAll(".lv-section");
  sections.forEach(sec => {
    const lv = sec.dataset.level; // lv1, lv2, lv3
    const show =
      activeLevel === "all" ||
      activeLevel === lv ||
      (activeLevel === "lv23" && (lv === "lv2" || lv === "lv3"));
    sec.classList.toggle("lv-hidden", !show);
  });

  // Update TOC visibility
  document.querySelectorAll(".toc-link").forEach(a => {
    const lv = a.dataset.level;
    if (!lv) { a.classList.remove("hidden-by-lv"); return; }
    const show =
      activeLevel === "all" ||
      activeLevel === lv ||
      (activeLevel === "lv23" && (lv === "lv2" || lv === "lv3"));
    a.classList.toggle("hidden-by-lv", !show);
  });

  // Show/update filter banner
  const existing = document.getElementById("lv-filter-banner");
  if (existing) existing.remove();
  if (activeLevel !== "all" && sections.length > 0) {
    const labels = { lv1: "Lv1（基礎知識）のみ表示中", lv2: "Lv2（共通テスト必須）のみ表示中", lv3: "Lv3（2次試験・難関大）のみ表示中", lv23: "Lv2・Lv3のみ表示中（Lv1非表示）" };
    const banner = document.createElement("div");
    banner.id = "lv-filter-banner";
    banner.className = "lv-filter-banner";
    banner.innerHTML = `<span>🎯 <strong>${labels[activeLevel]}</strong> — 対象外のレベルを非表示にしています</span><button class="mini-btn" id="reset-lv-btn">全Lv表示に戻す</button>`;
    const body = document.getElementById("markdown-body");
    body.prepend(banner);
    document.getElementById("reset-lv-btn").onclick = () => {
      activeLevel = "all";
      localStorage.setItem("uc_level", "all");
      applyLevelFilter();
    };
  }
}

function wrapLevelSections(container) {
  const children = Array.from(container.children);
  let currentWrapper = null;
  for (const el of children) {
    if (el.tagName === "H2") {
      const txt = el.textContent;
      let lv = null;
      if (txt.includes("Lv1") || txt.includes("🔵")) lv = "lv1";
      else if (txt.includes("Lv2") || txt.includes("🟢")) lv = "lv2";
      else if (txt.includes("Lv3") || txt.includes("🔴")) lv = "lv3";
      if (lv) {
        el.classList.add(`lv-heading-${lv}`);
        currentWrapper = document.createElement("section");
        currentWrapper.className = "lv-section";
        currentWrapper.dataset.level = lv;
        container.insertBefore(currentWrapper, el);
        currentWrapper.appendChild(el);
        continue;
      } else {
        currentWrapper = null;
      }
    }
    if (currentWrapper) {
      // Stop wrapping at bottom navigation paragraph
      if (el.tagName === "P" && el.textContent.includes("目次へ戻る")) {
        currentWrapper = null;
      } else {
        currentWrapper.appendChild(el);
      }
    }
  }
}

function buildTOC(container) {
  const toc = document.getElementById("toc-list");
  const headings = container.querySelectorAll("h2, h3");
  toc.innerHTML = "";
  let idx = 0;
  headings.forEach(h => {
    const id = `sec-${idx++}`;
    h.id = id;
    const a = document.createElement("a");
    a.href = `#${currentPath}::${id}`;
    a.className = `toc-link ${h.tagName === "H3" ? "lv-h3" : ""}`;
    a.textContent = h.textContent.replace(/^#+\s*/, "");
    const sec = h.closest(".lv-section");
    if (sec) a.dataset.level = sec.dataset.level;
    a.onclick = (e) => {
      e.preventDefault();
      h.scrollIntoView({ behavior: "smooth", block: "start" });
      closeMobileDrawers();
    };
    toc.appendChild(a);
  });
}

async function renderPage(rawPath, pushHistory = true) {
  const [path, anchor] = rawPath.split("::");
  const targetPath = path || "README.md";
  currentPath = targetPath;

  if (pushHistory && pageHistory[pageHistory.length - 1] !== targetPath) {
    pageHistory.push(targetPath);
    if (pageHistory.length > 30) pageHistory.shift();
  }

  renderNav();
  updateBreadcrumbs(targetPath);
  closeMobileDrawers();

  const body = document.getElementById("markdown-body");
  body.innerHTML = '<div class="loading">読み込み中...</div>';

  try {
    let md = pageCache.get(targetPath);
    if (!md) {
      const res = await fetch(`./${targetPath}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      md = await res.text();
      pageCache.set(targetPath, md);
    }

    // 1. Extract mermaid blocks before marked parsing
    const mermaidBlocks = [];
    let mdProtected = md.replace(/```mermaid\r?\n([\s\S]*?)```/g, (_, code) => {
      const i = mermaidBlocks.length;
      mermaidBlocks.push(code.trim());
      return `\n\n<div class="mermaid-slot" data-idx="${i}"></div>\n\n`;
    });

    // 2. Protect LaTeX math ($$...$$ and $...$) from marked.js (prevents _ from becoming <em>)
    const mathBlocks = [];
    const protectMath = (src) => {
      // Skip fenced code blocks & inline code
      const codeSlots = [];
      let s = src.replace(/```[\s\S]*?```|`[^`\n]+`/g, (m) => {
        const idx = codeSlots.length;
        codeSlots.push(m);
        return `@@CODE_SLOT_${idx}@@`;
      });
      // Block math $$...$$
      s = s.replace(/\$\$([\s\S]+?)\$\$/g, (m) => {
        const idx = mathBlocks.length;
        mathBlocks.push(m);
        return `@@MATH_SLOT_${idx}@@`;
      });
      // Inline math $...$ (non-greedy, single line, not escaped \$)
      s = s.replace(/(?<!\\)\$(?!\$)([^$\n]+?)(?<!\\)\$/g, (m) => {
        const idx = mathBlocks.length;
        mathBlocks.push(m);
        return `@@MATH_SLOT_${idx}@@`;
      });
      // Restore code slots before marked
      s = s.replace(/@@CODE_SLOT_(\d+)@@/g, (_, i) => codeSlots[Number(i)]);
      return s;
    };

    mdProtected = protectMath(mdProtected);

    marked.setOptions({ gfm: true, breaks: false });
    let renderedHtml = marked.parse(mdProtected);

    // Restore math slots safely (HTML-escape < and > inside math so HTML parser doesn't eat them)
    renderedHtml = renderedHtml.replace(/@@MATH_SLOT_(\d+)@@/g, (_, i) => {
      return mathBlocks[Number(i)].replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    });

    body.innerHTML = renderedHtml;

    // Fix relative links and images
    body.querySelectorAll("a[href]").forEach(a => {
      const href = a.getAttribute("href");
      if (!href || href.startsWith("http://") || href.startsWith("https://") || href.startsWith("#")) return;
      if (href.endsWith(".md")) {
        const resolved = resolvePath(targetPath, href);
        a.setAttribute("href", `#${resolved}`);
      } else {
        const resolved = resolvePath(targetPath, href);
        a.setAttribute("href", `./${resolved}`);
        a.setAttribute("target", "_blank");
      }
    });

    body.querySelectorAll("img[src]").forEach(img => {
      const src = img.getAttribute("src");
      if (!src || src.startsWith("http://") || src.startsWith("https://")) return;
      img.setAttribute("src", `./${resolvePath(targetPath, src)}`);
    });

    // Style special blockquotes (Principle / Warning)
    body.querySelectorAll("blockquote").forEach(bq => {
      const t = bq.textContent;
      if (t.includes("統一原理") || t.includes("クロスリンク")) bq.classList.add("principle-box");
      else if (t.includes("引っかけ注意") || t.includes("[!WARNING]")) bq.classList.add("warn-box");
    });

    // Wrap Lv1 / Lv2 / Lv3 sections
    wrapLevelSections(body);
    buildTOC(body);
    applyLevelFilter();

    // Render KaTeX math
    if (window.renderMathInElement) {
      renderMathInElement(body, {
        delimiters: [
          { left: "$$", right: "$$", display: true },
          { left: "$", right: "$", display: false }
        ],
        throwOnError: false
      });
    }

    // Render Mermaid diagrams
    const slots = body.querySelectorAll(".mermaid-slot");
    if (slots.length > 0) {
      let tries = 0;
      while (!window.__mermaid && tries < 40) {
        await new Promise(r => setTimeout(r, 100));
        tries++;
      }
      if (window.__mermaid) {
        for (const slot of slots) {
          const code = mermaidBlocks[Number(slot.dataset.idx)];
          const div = document.createElement("div");
          div.className = "mermaid";
          div.textContent = code;
          slot.replaceWith(div);
        }
        try {
          await window.__mermaid.run({ nodes: body.querySelectorAll(".mermaid") });
        } catch (err) {
          console.warn("Mermaid render warning:", err);
        }
      }
    }

    // Cloze mode tap-to-reveal
    body.querySelectorAll("strong").forEach(st => {
      st.addEventListener("click", () => {
        if (document.body.classList.contains("cloze-mode")) {
          st.classList.toggle("revealed");
        }
      });
    });

    // Click-to-zoom lightbox for Mermaid diagrams & structural formula SVGs
    const openModal = (node) => {
      const modal = document.createElement("div");
      modal.className = "diagram-modal";
      const inner = document.createElement("div");
      inner.className = "diagram-modal-inner";
      inner.appendChild(node.cloneNode(true));
      modal.appendChild(inner);
      modal.addEventListener("click", (e) => { if (e.target === modal) modal.remove(); });
      document.body.appendChild(modal);
    };
    body.querySelectorAll(".mermaid, img").forEach(el => {
      el.title = "クリックで拡大表示";
      el.addEventListener("click", () => openModal(el));
    });

    if (anchor) {
      const targetEl = document.getElementById(anchor);
      if (targetEl) targetEl.scrollIntoView({ behavior: "smooth" });
    } else {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  } catch (err) {
    body.innerHTML = `<div class="loading">ページの読み込みに失敗しました (${targetPath}): ${err.message}</div>`;
  }
}

// Search
async function loadSearchIndex() {
  try {
    const res = await fetch("./data/search_index.json?v=1");
    if (res.ok) searchIndex = await res.json();
  } catch (e) {
    console.warn("Search index unavailable", e);
  }
}

function runSearch(q) {
  const box = document.getElementById("search-results");
  const query = q.trim().toLowerCase();
  if (!query) { box.hidden = true; return; }
  const hits = [];
  for (const doc of searchIndex) {
    const titleHit = doc.title.toLowerCase().includes(query);
    const headingHit = doc.headings.find(h => h.toLowerCase().includes(query));
    const bodyIdx = doc.body.toLowerCase().indexOf(query);
    if (titleHit || headingHit || bodyIdx !== -1) {
      let snippet = "";
      if (headingHit) snippet = `見出し: ${headingHit}`;
      else if (bodyIdx !== -1) {
        const start = Math.max(0, bodyIdx - 28);
        snippet = "…" + doc.body.slice(start, bodyIdx + 65) + "…";
      }
      hits.push({ doc, score: (titleHit ? 3 : 0) + (headingHit ? 2 : 0) + 1, snippet });
    }
  }
  hits.sort((a, b) => b.score - a.score);
  if (hits.length === 0) {
    box.innerHTML = `<div class="search-empty">「${q}」に一致する項目が見つかりませんでした</div>`;
  } else {
    box.innerHTML = hits.slice(0, 12).map(h => `
      <a class="search-item" href="#${h.doc.path}">
        <div class="search-item-title"><span class="search-item-stage">${h.doc.stage}</span>${h.doc.title}</div>
        ${h.snippet ? `<div class="search-item-snippet">${h.snippet}</div>` : ""}
      </a>
    `).join("");
  }
  box.hidden = false;
}

function closeMobileDrawers() {
  const layout = document.getElementById("layout");
  layout.classList.remove("nav-open-mobile", "toc-open-mobile");
  document.getElementById("backdrop").hidden = true;
}

// Event Listeners
window.addEventListener("hashchange", () => {
  const target = decodeURIComponent(location.hash.replace(/^#/, "")) || "README.md";
  renderPage(target);
});

document.querySelectorAll(".tab-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    navMode = btn.dataset.mode;
    renderNav();
  });
});

document.querySelectorAll(".lv-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    activeLevel = btn.dataset.lv;
    localStorage.setItem("uc_level", activeLevel);
    applyLevelFilter();
  });
});

document.getElementById("cloze-btn").addEventListener("click", (e) => {
  const on = document.body.classList.toggle("cloze-mode");
  e.currentTarget.classList.toggle("active", on);
  if (!on) document.querySelectorAll("strong.revealed").forEach(el => el.classList.remove("revealed"));
});

document.getElementById("focus-btn").addEventListener("click", (e) => {
  const layout = document.getElementById("layout");
  const on = layout.classList.toggle("focus-mode");
  e.currentTarget.classList.toggle("active", on);
});

document.getElementById("toggle-nav-btn").addEventListener("click", () => {
  const layout = document.getElementById("layout");
  layout.classList.remove("focus-mode");
  document.getElementById("focus-btn").classList.remove("active");
  if (window.innerWidth <= 860) {
    const open = layout.classList.toggle("nav-open-mobile");
    document.getElementById("backdrop").hidden = !open;
  } else {
    layout.classList.toggle("nav-collapsed");
  }
});

document.getElementById("toggle-toc-btn").addEventListener("click", () => {
  const layout = document.getElementById("layout");
  if (window.innerWidth <= 1120) {
    const open = layout.classList.toggle("toc-open-mobile");
    document.getElementById("backdrop").hidden = !open;
  } else {
    layout.classList.toggle("toc-collapsed");
  }
});

document.getElementById("backdrop").addEventListener("click", closeMobileDrawers);

document.getElementById("back-history-btn").addEventListener("click", () => {
  if (pageHistory.length >= 2) {
    pageHistory.pop(); // remove current
    const prev = pageHistory.pop();
    location.hash = `#${prev}`;
  }
});

const searchInput = document.getElementById("search-input");
searchInput.addEventListener("input", (e) => runSearch(e.target.value));
searchInput.addEventListener("focus", (e) => { if (e.target.value.trim()) runSearch(e.target.value); });
document.addEventListener("click", (e) => {
  if (!e.target.closest(".search-wrap")) document.getElementById("search-results").hidden = true;
});

const launchCurrentQuiz = () => {
  if (window.UnifiedQuiz && currentPath !== "README.md") {
    window.UnifiedQuiz.open(currentPath, getChapterTitle(currentPath), activeLevel);
  }
};
document.getElementById("open-quiz-btn")?.addEventListener("click", launchCurrentQuiz);
document.getElementById("floating-quiz-btn")?.addEventListener("click", launchCurrentQuiz);
window.addEventListener("uc-progress-updated", renderNav);

document.addEventListener("keydown", (e) => {
  if (document.getElementById("quiz-overlay") && !document.getElementById("quiz-overlay").hidden) return;
  if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") {
    if (e.key === "Escape") { e.target.blur(); document.getElementById("search-results").hidden = true; }
    return;
  }
  if (e.key === "/") { e.preventDefault(); searchInput.focus(); }
  else if (e.key.toLowerCase() === "f") { document.getElementById("focus-btn").click(); }
  else if (e.key.toLowerCase() === "m") { document.getElementById("cloze-btn").click(); }
  else if (e.key.toLowerCase() === "t") { launchCurrentQuiz(); }
});

// Init
loadSearchIndex();
const initHash = decodeURIComponent(location.hash.replace(/^#/, "")) || "README.md";
renderPage(initHash);
