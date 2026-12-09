/* ════════════════════════════════════════════
   panels.js — 排行榜、錯題複習／小測驗、自訂單字面板
   ════════════════════════════════════════════ */

const Panels = (() => {
  let _getChosenLevel = () => 'elementary';
  let _showEl = id => {
    const el = document.getElementById(id);
    if (el) { el.classList.remove('hidden'); el.classList.add('active'); }
  };
  let _hideEl = id => {
    const el = document.getElementById(id);
    if (el) { el.classList.add('hidden'); el.classList.remove('active'); }
  };

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // ── localStorage（排行榜與最高分）─────────────
  const SK = Config.STORAGE_KEY;
  function defaultData() {
    return {
      highScore: { elementary: 0, middle: 0, high: 0, toeic600: 0, toeic999: 0 },
      bestTime:  { elementary: 0, middle: 0, high: 0, toeic600: 0, toeic999: 0 },
      leaderboard: [],
    };
  }
  function loadData() {
    try { return JSON.parse(localStorage.getItem(SK)) || defaultData(); }
    catch { return defaultData(); }
  }
  function saveData(d) {
    localStorage.setItem(SK, JSON.stringify(d));
  }

  function saveLeaderboardEntry(name, killCount, time, level) {
    const data = loadData();
    if (!data.leaderboard) data.leaderboard = [];
    const mins = Math.floor(time / 60), secs = Math.floor(time % 60);
    data.leaderboard.push({
      name: name || '匿名',
      kills: killCount,
      time: `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`,
      level,
      date: new Date().toLocaleDateString('zh-TW'),
    });
    data.leaderboard.sort((a, b) => b.kills - a.kills);
    data.leaderboard = data.leaderboard.slice(0, 20);
    saveData(data);
  }

  function renderLeaderboard() {
    const data = loadData();
    const list = data.leaderboard || [];
    const el = document.getElementById('lb-list');
    if (list.length === 0) {
      el.innerHTML = '<div class="lb-empty">還沒有紀錄，快去挑戰吧！</div>';
      return;
    }
    el.innerHTML = list.map((entry, i) => `
      <div class="lb-entry">
        <span class="lb-rank lb-rank-${i + 1}">#${i + 1}</span>
        <span class="lb-name">${escapeHtml(entry.name)}</span>
        <span class="lb-score"><img src="assets/sprites/ui_skull.svg" class="inline-svg-icon-sm" alt=""> ${entry.kills}</span>
        <span class="lb-level">Lv.${entry.level}</span>
        <span class="lb-level" style="color:#aaa;font-size:0.75rem">${escapeHtml(entry.date)}</span>
      </div>
    `).join('');
  }

  // ── 錯題複習與小測驗 ──────────────────────────
  let rvQuizItems = [];
  let rvQuizIdx = 0;
  let rvQuizCorrect = 0;
  let rvQuizLocked = false;

  function exitReviewQuizMode() {
    document.getElementById('rv-quiz-area').classList.add('hidden');
    document.getElementById('rv-list').classList.remove('hidden');
    document.getElementById('rv-actions').classList.remove('hidden');
  }

  function pickReviewDistractors(targetItem) {
    const pool = (typeof Levels !== 'undefined' && Levels.getQuestions)
      ? Levels.getQuestions(_getChosenLevel())
      : [];
    const candidates = [];
    for (const q of pool) {
      if (q.translation && q.translation !== targetItem.translation) candidates.push(q.translation);
    }
    for (const w of WrongWords.getAll()) {
      if (w.translation && w.translation !== targetItem.translation) candidates.push(w.translation);
    }
    const unique = [...new Set(candidates)].sort(() => Math.random() - 0.5);
    while (unique.length < 2) unique.push(unique.length === 0 ? '其他意思' : '未知單字');
    return unique.slice(0, 2);
  }

  function renderReviewQuizStep() {
    const progEl = document.getElementById('rv-quiz-progress');
    const wordEl = document.getElementById('rv-quiz-word');
    const optsEl = document.getElementById('rv-quiz-opts');
    const fbEl   = document.getElementById('rv-quiz-feedback');
    fbEl.classList.add('hidden');
    rvQuizLocked = false;

    if (rvQuizIdx >= rvQuizItems.length) {
      progEl.textContent = '練習完成！';
      wordEl.textContent = `答對 ${rvQuizCorrect} / ${rvQuizItems.length} 題`;
      document.getElementById('rv-quiz-speak').classList.add('hidden');
      optsEl.innerHTML = '';
      return;
    }

    document.getElementById('rv-quiz-speak').classList.remove('hidden');
    const item = rvQuizItems[rvQuizIdx];
    progEl.textContent = `第 ${rvQuizIdx + 1} / ${rvQuizItems.length} 題`;
    wordEl.textContent = item.word;
    setTimeout(() => Audio.speakAsync(item.word), 200);

    const distractors = pickReviewDistractors(item);
    const opts = [
      { label: item.translation, correct: true },
      { label: distractors[0], correct: false },
      { label: distractors[1], correct: false },
    ].sort(() => Math.random() - 0.5);

    optsEl.innerHTML = '';
    opts.forEach(opt => {
      const btn = document.createElement('button');
      btn.className = 'rv-quiz-opt';
      btn.textContent = opt.label;
      btn.addEventListener('click', () => {
        if (rvQuizLocked) return;
        rvQuizLocked = true;
        Audio.playClick();
        if (opt.correct) {
          rvQuizCorrect++;
          btn.classList.add('correct');
          Audio.playHit(1);
          fbEl.textContent = '答對了！';
        } else {
          btn.classList.add('wrong');
          Audio.playMiss();
          fbEl.textContent = `正解：${item.translation}`;
        }
        fbEl.classList.remove('hidden');
        setTimeout(() => {
          rvQuizIdx++;
          renderReviewQuizStep();
        }, opt.correct ? 650 : 1200);
      });
      optsEl.appendChild(btn);
    });
  }

  function updateReviewBadge() {
    const n = WrongWords.count();
    const badge = document.getElementById('review-count-badge');
    if (n > 0) {
      badge.textContent = n;
      badge.classList.remove('hidden');
    } else {
      badge.classList.add('hidden');
    }
  }

  function renderReviewList() {
    const list = WrongWords.getAll();
    const el   = document.getElementById('rv-list');
    const quizBtn = document.getElementById('rv-quiz-btn');
    if (quizBtn) quizBtn.disabled = list.length === 0;
    if (list.length === 0) {
      el.innerHTML = '<div class="rv-empty">尚未有答錯的紀錄</div>';
      return;
    }
    el.innerHTML = list.map((item, i) =>
      `<div class="rv-item">
        <span class="rv-badge">×${item.wrongCount}</span>
        <button class="rv-speak" data-idx="${i}" title="播放發音"><img src="assets/sprites/ui_sound_on.svg" class="inline-svg-icon-sm" alt="發音"></button>
        <div class="rv-info">
          <span class="rv-word">${escapeHtml(item.word)}</span>
          ${item.phonetic ? `<span class="rv-phon">[${escapeHtml(item.phonetic)}]</span>` : ''}
        </div>
        <span class="rv-cn">${escapeHtml(item.translation)}</span>
      </div>`
    ).join('');
    el.querySelectorAll('.rv-speak').forEach(btn => {
      btn.addEventListener('click', () => {
        const item = WrongWords.getAll()[parseInt(btn.dataset.idx, 10)];
        if (item) Audio.speakSpelled(item.word, item.translation);
      });
    });
  }

  // ── 家長自訂單字面板 ──────────────────────────
  function addCustomWordFromInput() {
    const wordEl = document.getElementById('cw-word');
    const cnEl   = document.getElementById('cw-cn');
    const word = wordEl.value.trim();
    const cn   = cnEl.value.trim();
    if (word && cn) {
      CustomWords.add(word, cn);
      wordEl.value = ''; cnEl.value = '';
      wordEl.focus();
      renderCustomWordList();
      Audio.playHit(1);
    }
  }

  function renderCustomWordList() {
    const list = CustomWords.getAll();
    const el = document.getElementById('cw-list');
    if (list.length === 0) {
      el.innerHTML = '<div class="cw-empty">尚未新增任何單字</div>';
      return;
    }
    el.innerHTML = list.map((item, i) =>
      `<div class="cw-item">
        <button class="cw-speak" data-idx="${i}" title="播放發音"><img src="assets/sprites/ui_sound_on.svg" class="inline-svg-icon-sm" alt="發音"></button>
        <span class="cw-word">${escapeHtml(item.word)}</span>
        <span class="cw-cn">${escapeHtml(item.translation)}</span>
        <button class="cw-del" data-idx="${i}">✕</button>
      </div>`
    ).join('');
    el.querySelectorAll('.cw-del').forEach(btn => {
      btn.addEventListener('click', () => {
        CustomWords.remove(parseInt(btn.dataset.idx, 10));
        renderCustomWordList();
      });
    });
    el.querySelectorAll('.cw-speak').forEach(btn => {
      btn.addEventListener('click', () => {
        const item = CustomWords.getAll()[parseInt(btn.dataset.idx, 10)];
        if (item) Audio.speakAsync(item.word).then(() => Audio.speakChinese(item.translation));
      });
    });
  }

  function init({ getChosenLevel, showEl, hideEl }) {
    if (getChosenLevel) _getChosenLevel = getChosenLevel;
    if (showEl) _showEl = showEl;
    if (hideEl) _hideEl = hideEl;

    // Review Panel
    document.getElementById('btn-review').addEventListener('click', () => {
      Audio.playClick();
      exitReviewQuizMode();
      renderReviewList();
      _showEl('review-panel');
    });
    document.getElementById('rv-close-btn').addEventListener('click', () => {
      Audio.playClick();
      exitReviewQuizMode();
      _hideEl('review-panel');
      updateReviewBadge();
    });
    document.getElementById('rv-clear-btn').addEventListener('click', () => {
      if (!confirm('確定要清除所有錯題紀錄嗎？')) return;
      Audio.playClick();
      WrongWords.clear();
      renderReviewList();
      updateReviewBadge();
    });
    document.getElementById('rv-quiz-btn').addEventListener('click', () => {
      const list = WrongWords.getAll();
      if (list.length === 0) return;
      Audio.playClick();
      rvQuizItems = [...list].sort(() => Math.random() - 0.5);
      rvQuizIdx = 0;
      rvQuizCorrect = 0;
      document.getElementById('rv-list').classList.add('hidden');
      document.getElementById('rv-actions').classList.add('hidden');
      document.getElementById('rv-quiz-area').classList.remove('hidden');
      renderReviewQuizStep();
    });
    document.getElementById('rv-quiz-speak').addEventListener('click', () => {
      const item = rvQuizItems[rvQuizIdx];
      if (item) Audio.speakAsync(item.word);
    });
    document.getElementById('rv-quiz-back').addEventListener('click', () => {
      Audio.playClick();
      exitReviewQuizMode();
    });
    updateReviewBadge();

    // Custom Word Panel
    document.getElementById('btn-custom-words').addEventListener('click', () => {
      Audio.playClick();
      renderCustomWordList();
      _showEl('custom-word-panel');
    });
    document.getElementById('cw-close-btn').addEventListener('click', () => {
      Audio.playClick();
      _hideEl('custom-word-panel');
    });
    document.getElementById('cw-add-btn').addEventListener('click', addCustomWordFromInput);
    document.getElementById('cw-cn').addEventListener('keydown', e => {
      if (e.key === 'Enter') addCustomWordFromInput();
    });
    document.getElementById('cw-export-btn').addEventListener('click', () => {
      Audio.playClick();
      const text = CustomWords.exportText();
      if (!text) { alert('目前沒有任何單字可匯出'); return; }
      const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
      const url  = URL.createObjectURL(blob);
      const a    = document.createElement('a');
      a.href = url;
      a.download = `kk_words_${new Date().toISOString().slice(0, 10)}.txt`;
      a.click();
      URL.revokeObjectURL(url);
    });
    document.getElementById('cw-import-btn').addEventListener('click', () => {
      Audio.playClick();
      const area = document.getElementById('cw-import-area');
      const opening = area.classList.contains('hidden');
      area.classList.toggle('hidden', !opening);
      if (opening) {
        document.getElementById('cw-import-text').value = '';
        document.getElementById('cw-import-text').focus();
      }
    });
    document.getElementById('cw-import-cancel').addEventListener('click', () => {
      Audio.playClick();
      document.getElementById('cw-import-area').classList.add('hidden');
    });
    document.getElementById('cw-import-confirm').addEventListener('click', () => {
      const text = document.getElementById('cw-import-text').value;
      const result = CustomWords.importText(text);
      if (!result.ok) {
        alert(result.error);
        return;
      }
      Audio.playHit(1);
      const skipMsg = result.skipped > 0 ? `（略過 ${result.skipped} 個重複）` : '';
      alert(`匯入成功！新增 ${result.added} 個單字${skipMsg}，共 ${result.total} 個`);
      document.getElementById('cw-import-area').classList.add('hidden');
      renderCustomWordList();
    });

    // Leaderboard
    document.getElementById('btn-leaderboard').addEventListener('click', () => {
      renderLeaderboard();
      _showEl('screen-leaderboard');
    });
    document.getElementById('btn-lb-close').addEventListener('click', () => {
      _hideEl('screen-leaderboard');
    });
    const _doSave = () => {
      if (window._scoreSaved) return;
      const name = document.getElementById('go-name-input').value.trim();
      if (!name) return;
      window._scoreSaved = true;
      document.getElementById('go-name-save').disabled = true;
      const s = window._pendingScore || {};
      saveLeaderboardEntry(name, s.kills || 0, s.time || 0, s.level || 1);
      document.getElementById('go-name-saved').classList.remove('hidden');
    };
    document.getElementById('go-name-save').addEventListener('click', _doSave);
    document.getElementById('go-name-save').addEventListener('touchend', e => {
      e.preventDefault();
      _doSave();
    });
  }

  return { init, loadData, saveData, updateReviewBadge, escapeHtml };
})();
