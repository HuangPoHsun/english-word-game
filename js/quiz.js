/* ════════════════════════════════════════════
   quiz.js — KK音標測驗邏輯
   ════════════════════════════════════════════ */

const Quiz = (() => {
  let quizLevel = 'elementary';
  let onDone = null;
  let currentQ = null;
  let canAnswer = true;
  let quizMode = 'level'; // 'level' | 'item' | 'boss'
  let streak = 0;
  let wrongCount = 0;

  const overlay    = document.getElementById('quiz-overlay');
  const badgeEl    = document.getElementById('quiz-badge');
  const hintEl     = document.getElementById('quiz-hint');
  const wordEl     = document.getElementById('quiz-word');
  const optsEl     = document.getElementById('quiz-opts');
  const feedEl     = document.getElementById('quiz-feedback');
  const soundBtn   = document.getElementById('quiz-sound-btn');
  const revealEl   = document.getElementById('word-reveal');
  const wrWordEl   = document.getElementById('wr-word');
  const wrPhonEl   = document.getElementById('wr-phonetic');
  const wrCnEl     = document.getElementById('wr-chinese');
  const wrCloseBtn = document.getElementById('wr-close');

  soundBtn.addEventListener('click', () => {
    if (!currentQ) return;
    Audio.speakAsync(currentQ.word);
  });

  // badgeOverride: optional string to replace the badge text (e.g. '✨ 道具考驗！')
  // mode: 'level' (default) | 'item' | 'boss' (boss mode: wrong answer exits quiz, no retry)
  function show(level, newLv, callback, badgeOverride, mode) {
    quizLevel = level; onDone = callback; canAnswer = true;
    quizMode = mode || 'level';
    wrongCount = 0;
    currentQ = pickQ();
    if (badgeOverride) {
      badgeEl.textContent = badgeOverride;
    } else {
      badgeEl.innerHTML = `<img src="assets/sprites/ui_xp.svg" class="inline-svg-icon" alt=""> 升級！Lv.<span id="quiz-lv">${newLv}</span>`;
    }
    wordEl.textContent = currentQ.word;
    hintEl.textContent = quizMode === 'boss'
      ? '只有一次機會！答對即可獲得整場魔王戰保證暴擊！'
      : '以下哪個是正確的中文意思？';
    feedEl.className = 'quiz-feedback hidden'; feedEl.textContent = '';
    buildOpts(currentQ);
    overlay.classList.remove('hidden'); overlay.classList.add('active');
    if (window._syncJoystickPointer) window._syncJoystickPointer();
    setTimeout(() => Audio.speakAsync(currentQ.word), 400);
  }

  function hide() {
    overlay.classList.add('hidden'); overlay.classList.remove('active');
    if (window._syncJoystickPointer) window._syncJoystickPointer();
  }

  // 依關卡分開追蹤已出現的單字，同一關不重複出題
  const usedPerLevel = {};
  function resetUsed() {
    Object.keys(usedPerLevel).forEach(k => delete usedPerLevel[k]);
    streak = 0;
  }

  function pickQ() {
    const pool = Levels.getQuestions(quizLevel);
    if (!usedPerLevel[quizLevel]) usedPerLevel[quizLevel] = new Set();
    const usedSet = usedPerLevel[quizLevel];
    // 只過濾「本關」已出題的單字
    let candidates = pool.filter(q => !usedSet.has(q.word));
    if (!candidates.length) { usedSet.clear(); candidates = pool; } // 本關全部出完才重置
    // 優先抽取家長自訂單字，確保自訂單字一定會出現
    const customCandidates = candidates.filter(q => q.type === 'custom');
    const finalCandidates = customCandidates.length > 0 ? customCandidates : candidates;
    const q = finalCandidates[Math.floor(Math.random() * finalCandidates.length)];
    usedSet.add(q.word);
    return q;
  }

  function buildOpts(q) {
    const nDist = quizLevel === 'elementary' ? 3 : 2;
    const opts = [
      { label: q.translation, correct: true },
      ...q.distractors.slice(0, nDist).map(d => ({ label: d.letter, correct: false })),
    ].sort(() => Math.random() - 0.5);
    optsEl.innerHTML = '';
    opts.forEach(opt => {
      const btn = document.createElement('button');
      btn.className = 'quiz-opt-btn';
      btn.innerHTML = `<span class="opt-cn">${opt.label}</span>`;
      btn.addEventListener('click', () => handleAnswer(opt.correct, btn));
      optsEl.appendChild(btn);
    });
  }

  function handleAnswer(correct, btn) {
    if (!canAnswer) return;
    canAnswer = false;
    Audio.playClick();
    if (correct) {
      streak++;
      btn.classList.add('correct');
      feedEl.textContent = streak >= 2 ? `答對了！連對 ${streak} 題！` : '答對了！';
      feedEl.className = 'quiz-feedback correct-fb';
      Audio.playHit(1);
      // Show word-reveal overlay, play TTS, wait for user to click ✓
      const q = currentQ;
      setTimeout(() => {
        hide();
        wrWordEl.textContent  = q.word;
        if (q.type === 'custom' || !q.phonetic) {
          wrPhonEl.textContent = '';
          wrPhonEl.style.display = 'none';
        } else {
          wrPhonEl.textContent = `[${q.phonetic}]`;
          wrPhonEl.style.display = '';
        }
        wrCnEl.textContent = q.translation;
        // Boss模式：按鈕立即開放（不等TTS），繼續戰鬥
        if (quizMode === 'boss') {
          wrCloseBtn.textContent = '繼續戰鬥！';
          wrCloseBtn.disabled = false;
          Audio.speakAsync(q.word).then(() => {
            if (q.translation) Audio.speakChinese(q.translation);
          });
        } else {
          wrCloseBtn.textContent = '繼續升級';
          wrCloseBtn.disabled = true;  // enabled only after TTS plays
          // 播英文 → 中文，共重複兩次，讓孩子充分吸收
          (async () => {
            for (let round = 0; round < 2; round++) {
              await Audio.speakAsync(q.word);
              if (q.translation) {
                await new Promise(r => setTimeout(r, 320));
                await Audio.speakChinese(q.translation);
              }
              if (round === 0) await new Promise(r => setTimeout(r, 700)); // 兩輪之間停頓
            }
            wrCloseBtn.disabled = false;
          })();
        }
        revealEl.classList.remove('hidden');
        revealEl.classList.add('active');
        if (window._syncJoystickPointer) window._syncJoystickPointer();
        const onClose = () => {
          wrCloseBtn.removeEventListener('click', onClose);
          revealEl.classList.add('hidden');
          revealEl.classList.remove('active');
          if (window._syncJoystickPointer) window._syncJoystickPointer();
          wrCloseBtn.textContent = '繼續升級'; // 重置按鈕文字
          onDone && onDone(true); // 傳 true 表示答對（boss模式需要）
        };
        wrCloseBtn.addEventListener('click', onClose);
      }, 500);
    } else {
      streak = 0;
      btn.classList.add('wrong');
      feedEl.textContent = '再試一次！';
      feedEl.className = 'quiz-feedback wrong-fb';
      Audio.playMiss();
      WrongWords.record(currentQ); // 記錄答錯單字
      if (quizMode === 'boss') {
        // Boss模式：答錯不重試，短暫提示後關閉，以 false 通知
        setTimeout(() => {
          hide();
          onDone && onDone(false);
        }, 700);
      } else if (quizLevel === 'elementary' && ++wrongCount >= 2) {
        // 國小：最多錯兩次，公布正解後放行（已記錯題本）
        feedEl.textContent = `正確答案是「${currentQ.translation}」`;
        [...optsEl.children].forEach(b => {
          if (b.textContent.trim() === currentQ.translation) b.classList.add('correct');
        });
        const q = currentQ;
        setTimeout(() => {
          hide();
          wrWordEl.textContent = q.word;
          wrPhonEl.textContent = q.phonetic ? `[${q.phonetic}]` : '';
          wrPhonEl.style.display = q.phonetic ? '' : 'none';
          wrCnEl.textContent = q.translation;
          wrCloseBtn.textContent = '記住了，繼續！';
          wrCloseBtn.disabled = true;
          (async () => {
            await Audio.speakAsync(q.word);
            if (q.translation) {
              await new Promise(r => setTimeout(r, 320));
              await Audio.speakChinese(q.translation);
            }
            wrCloseBtn.disabled = false;
          })();
          revealEl.classList.remove('hidden');
          revealEl.classList.add('active');
          if (window._syncJoystickPointer) window._syncJoystickPointer();
          const onClose = () => {
            wrCloseBtn.removeEventListener('click', onClose);
            revealEl.classList.add('hidden');
            revealEl.classList.remove('active');
            if (window._syncJoystickPointer) window._syncJoystickPointer();
            wrCloseBtn.textContent = '繼續升級';
            onDone && onDone(true);
          };
          wrCloseBtn.addEventListener('click', onClose);
        }, 1200);
      } else {
        setTimeout(() => {
          btn.classList.remove('wrong');
          feedEl.className = 'quiz-feedback hidden';
          canAnswer = true;
          Audio.speakAsync(currentQ.word);
        }, 800);
      }
    }
  }

  // 鍵盤快捷操作：1/2/3 選答案、R/S 聽發音、Enter/Space 繼續升級
  document.addEventListener('keydown', e => {
    if (revealEl.classList.contains('active')) {
      if ((e.key === 'Enter' || e.key === ' ') && !wrCloseBtn.disabled) {
        e.preventDefault();
        wrCloseBtn.click();
      }
      return;
    }
    if (!overlay.classList.contains('active')) return;
    if (['1','2','3','4'].includes(e.key)) {
      const idx = parseInt(e.key, 10) - 1;
      const btns = optsEl.querySelectorAll('.quiz-opt-btn');
      if (btns[idx]) btns[idx].click();
    } else if (e.key === 'r' || e.key === 'R' || e.key === 's' || e.key === 'S') {
      soundBtn.click();
    }
  });

  return { show, hide, resetUsed };
})();
