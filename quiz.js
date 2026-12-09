// Interactive Chapter Quiz Engine (mitosis-master style: Normal + Oni 60s TA, no Easy mode)
(() => {
  const STORAGE_KEY = "uc_quiz_progress_v1";
  const ONI_DURATION = 60;
  const ONI_PENALTY = 5;
  const ONI_BONUS_STREAK = 5;
  const ONI_BONUS_SEC = 3;

  let quizDB = null;
  let muted = localStorage.getItem("uc_quiz_muted") === "1";
  let state = {
    open: false,
    chapterPath: null,
    chapterTitle: "",
    mode: null, // 'normal' | 'oni'
    lvFilter: "all",
    pool: [],
    currentIdx: 0,
    currentQ: null,
    currentChoices: [],
    correctChoiceIdx: -1,
    score: 0,
    streak: 0,
    maxStreak: 0,
    mistakes: 0,
    timeLeft: ONI_DURATION,
    timerId: null,
    locked: false
  };

  // --- Progress Storage ---
  function loadProgress() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    } catch {
      return {};
    }
  }
  function saveProgress(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }
  function getChapterProgress(path) {
    const all = loadProgress();
    return all[path] || { cleared: false, oniUnlocked: false, bestOni: 0 };
  }
  function updateChapterProgress(path, patch) {
    const all = loadProgress();
    all[path] = { ...getChapterProgress(path), ...patch };
    saveProgress(all);
    window.dispatchEvent(new CustomEvent("uc-progress-updated"));
  }

  // --- Sound FX (Web Audio API) ---
  let audioCtx = null;
  function getAudio() {
    if (muted) return null;
    if (!audioCtx && (window.AudioContext || window.webkitAudioContext)) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx && audioCtx.state === "suspended") audioCtx.resume();
    return audioCtx;
  }
  function beep(freq, dur, type = "sine", delay = 0, vol = 0.12) {
    const ctx = getAudio();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime + delay);
    gain.gain.setValueAtTime(vol, ctx.currentTime + delay);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime + delay);
    osc.stop(ctx.currentTime + delay + dur);
  }
  const SFX = {
    ok: () => { beep(660, 0.09, "sine", 0); beep(880, 0.14, "sine", 0.07); },
    ng: () => { beep(220, 0.14, "sawtooth", 0, 0.09); beep(180, 0.18, "sawtooth", 0.1, 0.09); },
    bonus: () => { [523, 659, 784, 1046].forEach((f, i) => beep(f, 0.12, "triangle", i * 0.06, 0.14)); },
    clear: (unlock) => {
      const notes = unlock ? [523, 659, 784, 987, 1046, 1318] : [523, 659, 784, 1046];
      notes.forEach((f, i) => beep(f, 0.18, "triangle", i * 0.08, 0.14));
    }
  };

  // --- Rank & Title ---
  function getOniRank(score) {
    if (score >= 18) return { rank: "S", title: "👑 化学の支配者" };
    if (score >= 12) return { rank: "A", title: "⚡ 難関大無双" };
    if (score >= 7) return { rank: "B", title: "🔥 共通テスト突破" };
    return { rank: "C", title: "🧪 挑戦者" };
  }

  // --- Data Helpers ---
  async function ensureDB() {
    if (quizDB) return quizDB;
    const res = await fetch("./data/quiz_data.json?v=3");
    if (!res.ok) throw new Error("クイズデータの読み込みに失敗しました");
    quizDB = await res.json();
    return quizDB;
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function getFilteredPool(path, lvFilter) {
    const entry = quizDB && quizDB[path];
    if (!entry) return [];
    const qs = entry.questions || [];
    if (lvFilter === "all") return qs;
    const filtered = qs.filter(q =>
      q.lv === "all" ||
      q.lv === lvFilter ||
      (lvFilter === "lv23" && (q.lv === "lv2" || q.lv === "lv3"))
    );
    return filtered.length >= 3 ? filtered : qs;
  }

  function buildChoices(correctItem, path, count) {
    const entry = quizDB[path];
    const sameChapterAnswers = (entry?.questions || []).map(x => x.a).filter(a => a !== correctItem.a);
    let distractors = [...new Set(sameChapterAnswers)];
    if (distractors.length < count - 1) {
      // Supplement from same domain
      const domain = entry?.domain;
      for (const [p, d] of Object.entries(quizDB)) {
        if (p !== path && d.domain === domain) {
          for (const q of d.questions) {
            if (q.a !== correctItem.a && !distractors.includes(q.a)) distractors.push(q.a);
          }
        }
      }
    }
    const picked = shuffle(distractors).slice(0, count - 1);
    const all = shuffle([correctItem.a, ...picked]);
    return { choices: all, correctIdx: all.indexOf(correctItem.a) };
  }

  function renderMath(el) {
    if (window.renderMathInElement) {
      renderMathInElement(el, {
        delimiters: [
          { left: "$$", right: "$$", display: true },
          { left: "$", right: "$", display: false }
        ],
        throwOnError: false
      });
    }
  }

  // --- UI Rendering ---
  function getOverlay() {
    let el = document.getElementById("quiz-overlay");
    if (!el) {
      el = document.createElement("div");
      el.id = "quiz-overlay";
      el.className = "quiz-overlay";
      el.hidden = true;
      document.body.appendChild(el);
    }
    return el;
  }

  function stopTimer() {
    if (state.timerId) {
      clearInterval(state.timerId);
      state.timerId = null;
    }
  }

  function closeQuiz() {
    stopTimer();
    state.open = false;
    state.mode = null;
    const ov = getOverlay();
    ov.hidden = true;
    ov.innerHTML = "";
  }

  function renderHome() {
    stopTimer();
    state.mode = null;
    const ov = getOverlay();
    const prog = getChapterProgress(state.chapterPath);
    const pool = getFilteredPool(state.chapterPath, state.lvFilter);
    const normalCount = Math.min(10, pool.length);
    const rankInfo = prog.bestOni > 0 ? getOniRank(prog.bestOni) : null;

    ov.innerHTML = `
      <div class="quiz-shell">
        <header class="quiz-header">
          <button class="quiz-nav-btn" id="quiz-close-btn">📖 参考書に戻る</button>
          <div class="quiz-header-title">${state.chapterTitle}</div>
          <button class="quiz-nav-btn" id="quiz-mute-btn">${muted ? "🔇 音OFF" : "🔊 音ON"}</button>
        </header>

        <div class="quiz-home-body">
          <div class="quiz-home-left">
            <div class="quiz-badge-row">
              <span class="quiz-status-pill ${prog.cleared ? "cleared" : ""}">${prog.cleared ? "✅ この章クリア済み" : "📝 未クリア"}</span>
              ${rankInfo ? `<span class="quiz-title-pill">称号：${rankInfo.title}（👹 ${prog.bestOni}問）</span>` : ""}
            </div>
            <h2 class="quiz-home-h1">${state.chapterTitle}</h2>
            <p class="quiz-home-sub">収録問題数：<strong>${pool.length}問</strong>（現在の出題レベル範囲）</p>

            <div class="quiz-lv-bar" role="group" aria-label="出題レベル">
              <span class="quiz-lv-label">出題範囲：</span>
              ${[["all","全Lv"],["lv1","Lv1"],["lv2","Lv2"],["lv3","Lv3"],["lv23","Lv2+3"]].map(([k,l]) =>
                `<button class="quiz-lv-btn ${state.lvFilter===k?"active":""}" data-qlv="${k}">${l}</button>`
              ).join("")}
            </div>

            <div class="quiz-rules">
              <div class="quiz-rules-title">📜 テストのルール</div>
              <ul>
                <li><strong>🧪 ふつう（確認テスト）</strong>：4択で ${normalCount}問 を全問突破すると目次に <strong>✅ クリア印</strong> が付き、<strong>👹 おに</strong> が解放されます。</li>
                <li><strong>👹 おに（60秒タイムアタック）</strong>：3択で60秒間に何問解けるか挑戦！ミスで <strong>-5秒</strong>、5連続正解ごとに <strong>+3秒</strong> ボーナス。</li>
                <li>キーボードの <strong>1 / 2 / 3（ふつうは4まで）</strong> キーで爆速回答できます。</li>
              </ul>
            </div>
          </div>

          <div class="quiz-home-right">
            <button class="quiz-mode-btn normal" id="start-normal-btn">
              <span class="mode-icon">🧪</span>
              <span class="mode-info">
                <strong>ふつう（4択・${normalCount}問）</strong>
                <small>じっくり確認テスト。クリアで目次に ✅ 印＆おに解放！</small>
              </span>
            </button>

            <button class="quiz-mode-btn oni ${prog.oniUnlocked ? "" : "locked"}" id="start-oni-btn" ${prog.oniUnlocked ? "" : "disabled"}>
              <span class="mode-icon">${prog.oniUnlocked ? "👹" : "🔒"}</span>
              <span class="mode-info">
                <strong>おに（60秒TA・3択）</strong>
                <small>${prog.oniUnlocked ? `制限時間60秒の高速3択バトル！（ベスト：${prog.bestOni}問）` : "「ふつう」をクリアすると解放されます"}</small>
              </span>
            </button>
          </div>
        </div>
      </div>
    `;

    ov.querySelector("#quiz-close-btn").onclick = closeQuiz;
    ov.querySelector("#quiz-mute-btn").onclick = () => {
      muted = !muted;
      localStorage.setItem("uc_quiz_muted", muted ? "1" : "0");
      renderHome();
    };
    ov.querySelectorAll(".quiz-lv-btn").forEach(b => {
      b.onclick = () => {
        state.lvFilter = b.dataset.qlv;
        renderHome();
      };
    });
    ov.querySelector("#start-normal-btn").onclick = () => startGame("normal");
    const oniBtn = ov.querySelector("#start-oni-btn");
    if (prog.oniUnlocked) oniBtn.onclick = () => startGame("oni");
  }

  function startGame(mode) {
    stopTimer();
    const rawPool = getFilteredPool(state.chapterPath, state.lvFilter);
    if (rawPool.length < 2) return;
    state.mode = mode;
    state.pool = mode === "normal" ? shuffle(rawPool).slice(0, Math.min(10, rawPool.length)) : shuffle(rawPool);
    state.currentIdx = 0;
    state.score = 0;
    state.streak = 0;
    state.maxStreak = 0;
    state.mistakes = 0;
    state.timeLeft = ONI_DURATION;
    state.locked = false;

    if (mode === "oni") {
      state.timerId = setInterval(() => {
        state.timeLeft -= 1;
        const tEl = document.getElementById("quiz-timer-val");
        if (tEl) {
          tEl.textContent = `${Math.max(0, state.timeLeft)}秒`;
          tEl.parentElement.classList.toggle("danger", state.timeLeft <= 10);
        }
        if (state.timeLeft <= 0) {
          stopTimer();
          renderResult();
        }
      }, 1000);
    }
    nextQuestion();
  }

  function nextQuestion() {
    if (state.mode === "normal" && state.currentIdx >= state.pool.length) {
      renderResult();
      return;
    }
    if (state.mode === "oni" && state.currentIdx >= state.pool.length) {
      state.pool = shuffle(state.pool);
      state.currentIdx = 0;
    }
    state.locked = false;
    const item = state.pool[state.currentIdx];
    const choiceCount = state.mode === "oni" ? 3 : 4;
    const { choices, correctIdx } = buildChoices(item, state.chapterPath, choiceCount);
    state.currentQ = item;
    state.currentChoices = choices;
    state.correctChoiceIdx = correctIdx;
    renderQuestion();
  }

  function renderQuestion() {
    const ov = getOverlay();
    const isOni = state.mode === "oni";
    const lvLabel = { lv1: "Lv1 基礎", lv2: "Lv2 共通テスト", lv3: "Lv3 2次試験", all: "総合" }[state.currentQ.lv] || "";
    const pct = isOni ? Math.max(0, (state.timeLeft / ONI_DURATION) * 100) : ((state.currentIdx) / state.pool.length) * 100;

    ov.innerHTML = `
      <div class="quiz-shell" id="quiz-shell">
        <header class="quiz-header">
          <button class="quiz-nav-btn" id="quiz-home-btn">🏠 テスト選択</button>
          <div class="quiz-hud">
            ${isOni ? `
              <span class="hud-pill timer ${state.timeLeft <= 10 ? "danger" : ""}">⏱ <strong id="quiz-timer-val">${state.timeLeft}秒</strong></span>
              <span class="hud-pill combo">🔥 ${state.streak}連続</span>
              <span class="hud-pill score">👹 ${state.score}問</span>
            ` : `
              <span class="hud-pill progress">第 ${state.currentIdx + 1} / ${state.pool.length} 問</span>
            `}
          </div>
          <button class="quiz-nav-btn" id="quiz-mute-btn">${muted ? "🔇" : "🔊"}</button>
        </header>

        <div class="quiz-progress-track"><div class="quiz-progress-fill ${isOni ? "oni" : ""}" style="width:${pct}%"></div></div>

        <div class="quiz-play-split">
          <div class="quiz-q-pane">
            <div class="quiz-q-meta">
              <span class="quiz-lv-tag ${state.currentQ.lv}">${lvLabel}</span>
              <span class="quiz-mode-tag">${isOni ? "👹 おに（3択・60秒TA）" : "🧪 ふつう（4択演習）"}</span>
            </div>
            <div class="quiz-q-text" id="quiz-q-text">${state.currentQ.q}</div>
            <div class="quiz-feedback" id="quiz-feedback" hidden></div>
          </div>

          <div class="quiz-choices-pane ${isOni ? "oni-choices" : ""}">
            ${state.currentChoices.map((c, idx) => `
              <button class="quiz-choice-card" data-idx="${idx}">
                <span class="key-badge">${idx + 1}</span>
                <span class="choice-text">${c}</span>
              </button>
            `).join("")}
          </div>
        </div>
      </div>
    `;

    ov.querySelector("#quiz-home-btn").onclick = renderHome;
    ov.querySelector("#quiz-mute-btn").onclick = () => {
      muted = !muted;
      localStorage.setItem("uc_quiz_muted", muted ? "1" : "0");
      ov.querySelector("#quiz-mute-btn").textContent = muted ? "🔇" : "🔊";
    };
    ov.querySelectorAll(".quiz-choice-card").forEach(btn => {
      btn.onclick = () => handleAnswer(Number(btn.dataset.idx));
    });
    renderMath(ov);
  }

  function handleAnswer(idx) {
    if (state.locked) return;
    const isOni = state.mode === "oni";
    const cards = document.querySelectorAll(".quiz-choice-card");
    const chosen = cards[idx];
    const correctCard = cards[state.correctChoiceIdx];
    const fb = document.getElementById("quiz-feedback");

    if (idx === state.correctChoiceIdx) {
      state.locked = true;
      chosen.classList.add("correct");
      state.score += 1;
      state.streak += 1;
      if (state.streak > state.maxStreak) state.maxStreak = state.streak;

      let bonusMsg = "";
      if (isOni && state.streak > 0 && state.streak % ONI_BONUS_STREAK === 0) {
        state.timeLeft += ONI_BONUS_SEC;
        SFX.bonus();
        bonusMsg = ` 🎉 ${state.streak}連続ボーナス +${ONI_BONUS_SEC}秒！`;
      } else {
        SFX.ok();
      }
      fb.hidden = false;
      fb.className = "quiz-feedback ok";
      fb.textContent = `⭕ 正解！${bonusMsg}`;
      state.currentIdx += 1;
      setTimeout(() => { if (state.open && state.mode) nextQuestion(); }, isOni ? 320 : 650);
    } else {
      state.mistakes += 1;
      state.streak = 0;
      SFX.ng();
      chosen.classList.add("wrong");
      const shell = document.getElementById("quiz-shell");
      if (shell) {
        shell.classList.remove("shake-error");
        void shell.offsetWidth;
        shell.classList.add("shake-error");
      }
      if (isOni) {
        state.timeLeft = Math.max(0, state.timeLeft - ONI_PENALTY);
        const tEl = document.getElementById("quiz-timer-val");
        if (tEl) tEl.textContent = `${state.timeLeft}秒`;
        fb.hidden = false;
        fb.className = "quiz-feedback ng";
        fb.textContent = `❌ 不正解（-${ONI_PENALTY}秒）！正解は「${state.correctChoiceIdx + 1}」`;
        if (state.timeLeft <= 0) {
          state.locked = true;
          stopTimer();
          setTimeout(renderResult, 450);
        }
      } else {
        // Normal mode: show correct answer, then move on with button or click
        state.locked = true;
        correctCard.classList.add("correct");
        fb.hidden = false;
        fb.className = "quiz-feedback ng";
        fb.innerHTML = `❌ 不正解 — 正解は <strong>${state.correctChoiceIdx + 1}</strong> です。<button class="quiz-next-btn" id="quiz-next-btn">次の問題へ →</button>`;
        document.getElementById("quiz-next-btn").onclick = () => {
          state.currentIdx += 1;
          nextQuestion();
        };
      }
    }
  }

  function renderResult() {
    stopTimer();
    const ov = getOverlay();
    const isOni = state.mode === "oni";
    const prev = getChapterProgress(state.chapterPath);
    let unlockedNow = false;

    if (!isOni) {
      if (!prev.oniUnlocked) unlockedNow = true;
      updateChapterProgress(state.chapterPath, { cleared: true, oniUnlocked: true });
      SFX.clear(unlockedNow);
    } else {
      const best = Math.max(prev.bestOni || 0, state.score);
      updateChapterProgress(state.chapterPath, { bestOni: best });
      SFX.clear(false);
    }

    const rank = isOni ? getOniRank(state.score) : null;
    ov.innerHTML = `
      <div class="quiz-shell">
        <header class="quiz-header">
          <button class="quiz-nav-btn" id="quiz-close-btn">📖 参考書に戻る</button>
          <div class="quiz-header-title">${state.chapterTitle} — 結果</div>
          <button class="quiz-nav-btn" id="quiz-home-btn">🏠 モード選択</button>
        </header>

        <div class="quiz-result-body">
          ${isOni ? `
            <div class="result-rank-badge rank-${rank.rank}">RANK ${rank.rank}</div>
            <h2 class="result-title">称号：${rank.title}</h2>
            <p class="result-stat">60秒スコア：<strong>${state.score} 問正解</strong>（最大連続：${state.maxStreak} ／ ミス：${state.mistakes}）</p>
          ` : `
            <div class="result-rank-badge rank-clear">✅ CLEAR!</div>
            <h2 class="result-title">${state.chapterTitle} をクリア！</h2>
            <p class="result-stat">目次に <strong>✅ クリア印</strong> がつきました！（正答数：${state.score} / ${state.pool.length} 問）</p>
            ${unlockedNow ? `<div class="unlock-banner">✨ どこかでとびらがひらいたようだ…！ <strong>👹 おにモード（60秒TA）</strong> が解放されました！</div>` : ""}
          `}

          <div class="result-actions">
            <button class="quiz-mode-btn normal" id="retry-btn">🔄 もう一度挑戦</button>
            ${(!isOni) ? `<button class="quiz-mode-btn oni" id="go-oni-btn">👹 おにモードに挑戦！</button>` : ""}
            <button class="quiz-nav-btn big" id="back-book-btn">📖 参考書に戻る</button>
          </div>
        </div>
      </div>
    `;

    ov.querySelector("#quiz-close-btn").onclick = closeQuiz;
    ov.querySelector("#back-book-btn").onclick = closeQuiz;
    ov.querySelector("#quiz-home-btn").onclick = renderHome;
    ov.querySelector("#retry-btn").onclick = () => startGame(state.mode);
    const goOni = ov.querySelector("#go-oni-btn");
    if (goOni) goOni.onclick = () => startGame("oni");
  }

  // Keyboard shortcuts while quiz is open (1-4 to answer, Esc to close)
  document.addEventListener("keydown", (e) => {
    if (!state.open) return;
    if (e.key === "Escape") {
      e.preventDefault();
      closeQuiz();
      return;
    }
    if (state.mode && !state.locked && ["1", "2", "3", "4"].includes(e.key)) {
      const idx = Number(e.key) - 1;
      if (idx < state.currentChoices.length) {
        e.preventDefault();
        handleAnswer(idx);
      }
    } else if (state.mode === "normal" && state.locked && e.key === "Enter") {
      const nextBtn = document.getElementById("quiz-next-btn");
      if (nextBtn) { e.preventDefault(); nextBtn.click(); }
    }
  });

  // Public API for app.js
  window.UnifiedQuiz = {
    async open(chapterPath, chapterTitle, currentLevelFilter) {
      try {
        await ensureDB();
        if (!quizDB[chapterPath] || quizDB[chapterPath].questions.length === 0) {
          alert("このページにはテスト問題がありません。各章を開いてお試しください。");
          return;
        }
        state.open = true;
        state.chapterPath = chapterPath;
        state.chapterTitle = chapterTitle || chapterPath;
        state.lvFilter = currentLevelFilter || "all";
        const ov = getOverlay();
        ov.hidden = false;
        renderHome();
      } catch (err) {
        alert(err.message);
      }
    },
    getProgress: loadProgress,
    hasQuiz: async (path) => {
      try {
        await ensureDB();
        return Boolean(quizDB[path] && quizDB[path].questions.length > 0);
      } catch {
        return false;
      }
    }
  };
})();
