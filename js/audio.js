/* ════════════════════════════════════════════
   audio.js — Web Audio API 合成音效
   ════════════════════════════════════════════ */

const Audio = (() => {
  let ctx = null;
  let _muted = false;

  function toggleMute() {
    _muted = !_muted;
    if (_bgMasterGain) _bgMasterGain.gain.value = _muted ? 0 : 1;
    // 同步控制 MP3 音量
    [_menuAudioEl, _normalAudioEl, _bossAudioEl].forEach(el => {
      if (el) el.volume = _muted ? 0 : 0.75;
    });
    if (_muted) {
      window.speechSynthesis && window.speechSynthesis.cancel();
    }
    return _muted;
  }
  function isMuted() { return _muted; }

  function getCtx() {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  // 射擊聲：電漿 "pew"（主體三角波急降 + 高頻諧波 snap）
  function playShoot() {
    if (_muted) return;
    const c = getCtx();
    const t = c.currentTime;

    // 主體：三角波 1100→220Hz，0.09s
    const body = c.createOscillator();
    const bg   = c.createGain();
    body.type = 'triangle';
    body.frequency.setValueAtTime(1100, t);
    body.frequency.exponentialRampToValueAtTime(220, t + 0.09);
    bg.gain.setValueAtTime(0, t);
    bg.gain.linearRampToValueAtTime(0.17, t + 0.006);
    bg.gain.exponentialRampToValueAtTime(0.001, t + 0.10);
    body.connect(bg); bg.connect(c.destination);
    body.start(t); body.stop(t + 0.11);

    // 高頻 snap：sine 3200→1000Hz，0.03s，增加清脆感
    const snap = c.createOscillator();
    const sg   = c.createGain();
    snap.type = 'sine';
    snap.frequency.setValueAtTime(3200, t);
    snap.frequency.exponentialRampToValueAtTime(1000, t + 0.03);
    sg.gain.setValueAtTime(0.055, t);
    sg.gain.exponentialRampToValueAtTime(0.001, t + 0.04);
    snap.connect(sg); sg.connect(c.destination);
    snap.start(t); snap.stop(t + 0.05);
  }

  // 命中聲：上升和弦，combo 越高頻率越高
  function playHit(combo = 0) {
    if (_muted) return;
    const c = getCtx();
    const base = combo >= 5 ? 660 : combo >= 3 ? 550 : 440;
    const freqs = [base, base * 1.25, base * 1.5];
    freqs.forEach((freq, i) => {
      const osc = c.createOscillator();
      const g   = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, c.currentTime + i * 0.09);
      g.gain.setValueAtTime(0, c.currentTime + i * 0.09);
      g.gain.linearRampToValueAtTime(0.35, c.currentTime + i * 0.09 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + i * 0.09 + 0.22);
      osc.connect(g); g.connect(c.destination);
      osc.start(c.currentTime + i * 0.09);
      osc.stop(c.currentTime + i * 0.09 + 0.25);
    });
  }

  // Miss 聲：下降 buzz
  function playMiss() {
    if (_muted) return;
    const c = getCtx();
    const osc = c.createOscillator();
    const g   = c.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(220, c.currentTime);
    osc.frequency.exponentialRampToValueAtTime(80, c.currentTime + 0.35);
    g.gain.setValueAtTime(0.28, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.35);
    osc.connect(g); g.connect(c.destination);
    osc.start(); osc.stop(c.currentTime + 0.38);
  }

  // 破 combo 音：短促下降
  function playComboBreak() {
    if (_muted) return;
    const c = getCtx();
    const osc = c.createOscillator();
    const g   = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(320, c.currentTime);
    osc.frequency.exponentialRampToValueAtTime(160, c.currentTime + 0.22);
    g.gain.setValueAtTime(0.22, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.22);
    osc.connect(g); g.connect(c.destination);
    osc.start(); osc.stop(c.currentTime + 0.25);
  }

  // 過關歡呼：C D E G C 上升音階
  function playVictory() {
    if (_muted) return;
    const c = getCtx();
    const notes = [261.6, 293.7, 329.6, 392.0, 523.3];
    const lens  = [0.13,  0.13,  0.13,  0.13,  0.45];
    let t = c.currentTime;
    notes.forEach((freq, i) => {
      const osc = c.createOscillator();
      const g   = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.45, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + lens[i]);
      osc.connect(g); g.connect(c.destination);
      osc.start(t); osc.stop(t + lens[i] + 0.02);
      t += lens[i];
    });
  }

  // 氣球爆破聲：transient + noise burst
  function playPop() {
    if (_muted) return;
    const c = getCtx();
    // 低頻爆破
    const osc = c.createOscillator();
    const g   = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(320, c.currentTime);
    osc.frequency.exponentialRampToValueAtTime(60, c.currentTime + 0.12);
    g.gain.setValueAtTime(0.55, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.18);
    osc.connect(g); g.connect(c.destination);
    osc.start(); osc.stop(c.currentTime + 0.2);
    // 白噪聲氣流
    const buf = c.createBuffer(1, c.sampleRate * 0.08, c.sampleRate);
    const d   = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const ns = c.createBufferSource();
    const ng = c.createGain();
    ns.buffer = buf;
    ng.gain.setValueAtTime(0.35, c.currentTime);
    ng.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.08);
    ns.connect(ng); ng.connect(c.destination);
    ns.start();
  }

  // UI 點擊：極短 click
  function playClick() {
    if (_muted) return;
    const c = getCtx();
    const osc = c.createOscillator();
    const g   = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(900, c.currentTime);
    g.gain.setValueAtTime(0.08, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.05);
    osc.connect(g); g.connect(c.destination);
    osc.start(); osc.stop(c.currentTime + 0.06);
  }

  // 語音快取（onvoiceschanged 時重置）
  let _cachedEnVoice = undefined; // undefined = not yet resolved

  function _findBestEnVoice(voices) {
    const en = voices.filter(v => v.lang.startsWith('en'));

    // 1. 優先：名稱含 Natural / Enhanced / Premium / Online 的英美語音（雲端或系統高品質）
    const enhanced = en.find(v =>
      /natural|enhanced|premium|online/i.test(v.name) &&
      (v.lang === 'en-US' || v.lang === 'en-GB')
    );
    if (enhanced) return enhanced;

    // 2. 已知高品質語音優先清單（含 iOS 16+ 新增語音）
    const priority = [
      'Google US English',                                           // Chrome Android
      'Ava',                                                         // macOS Ventura+
      'Nora',                                                        // macOS
      'Nicky',                                                       // iOS 16+ en-US（清晰自然）
      'Aaron',                                                       // iOS 16+ en-US
      'Shelley',                                                     // iOS 16+ en-US
      'Siri Voice 1', 'Siri Voice 2', 'Siri Voice 3',               // macOS / iOS Siri
      'Samantha',                                                    // iOS / macOS 經典
      'Alex',                                                        // macOS 經典
      'Karen',                                                       // iOS en-AU（口音清晰）
      'Daniel',                                                      // iOS en-GB（口音清晰）
      'Microsoft Aria Online (Natural) - English (United States)',   // Windows 11
      'Microsoft Jenny Online (Natural) - English (United States)',
      'Microsoft Guy Online (Natural) - English (United States)',
      'Microsoft Zira Desktop - English (United States)',
      'Microsoft David Desktop - English (United States)',
    ];
    for (const name of priority) {
      const v = en.find(v => v.name === name);
      if (v) return v;
    }

    // 3. 任何 en-US，再退到任何英語
    return en.find(v => v.lang === 'en-US') || en[0] || null;
  }

  // 預載語音清單（在 DOMContentLoaded 或 Game.init 後呼叫一次）
  function initVoices() {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.onvoiceschanged = () => {
      _cachedEnVoice = _findBestEnVoice(window.speechSynthesis.getVoices());
    };
    const v = window.speechSynthesis.getVoices();
    if (v.length) _cachedEnVoice = _findBestEnVoice(v);
  }

  // 選出最佳英文語音
  function getBestEnVoice() {
    if (_cachedEnVoice !== undefined) return _cachedEnVoice;
    const voices = window.speechSynthesis.getVoices();
    return _findBestEnVoice(voices);
  }

  // TTS 播放期間短暫降低背景音樂音量（duck），結束後恢復
  function _duckBgMusic() {
    [_menuAudioEl, _normalAudioEl, _bossAudioEl].forEach(el => {
      if (el && !el.paused) el.volume = 0.10;
    });
  }

  function _unduckBgMusic() {
    if (_muted) return;
    [_menuAudioEl, _normalAudioEl, _bossAudioEl].forEach(el => {
      if (el && !el.paused) el.volume = 0.75;
    });
  }

  // 英文 TTS（一般出題時使用）
  function speak(word) {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(word);
    u.lang   = 'en-US';
    u.rate   = 0.95;   // 接近自然語速（過慢反而機器感重，iOS 尤其明顯）
    u.pitch  = 1.0;    // 中性音調
    u.volume = 1.0;    // 明確設為最大音量
    const v = getBestEnVoice();
    if (v) u.voice = v;
    _duckBgMusic();
    let done = false;
    const finish = () => { if (!done) { done = true; _unduckBgMusic(); } };
    u.onend   = finish;
    u.onerror = finish;
    window.speechSynthesis.speak(u);
    setTimeout(finish, Math.max(1500, word.length * 200));
  }

  // 英文 TTS — 回傳 Promise，完成後 resolve
  function speakAsync(text, lang = 'en-US', rate = 0.88, volume = 1.0) {
    return new Promise(resolve => {
      if (_muted || !('speechSynthesis' in window)) { resolve(); return; }
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang   = lang;
      u.rate   = rate;
      u.pitch  = 1.0;
      u.volume = volume;
      if (lang.startsWith('en')) {
        const v = getBestEnVoice();
        if (v) u.voice = v;
      }
      _duckBgMusic();
      let done = false;
      const finish = () => { if (!done) { done = true; _unduckBgMusic(); resolve(); } };
      u.onend   = finish;
      u.onerror = finish;
      window.speechSynthesis.speak(u);
      // 安全 fallback：避免 onend 不觸發
      setTimeout(finish, Math.max(2200, text.length * 280));
    });
  }

  // 中文 TTS（明確設定音量最大，補償部分系統中文語音較小聲的問題）
  function speakChinese(text) {
    return speakAsync(text, 'zh-TW', 0.82, 1.0);
  }

  // 輔助：等待指定毫秒
  function _delay(ms) { return new Promise(r => setTimeout(r, ms)); }

  // 拼音音素對照（Phonics 風格，接近字母在單字中的實際發音）
  // 母音用短音，子音加最短的輔助母音讓 TTS 清楚發出
  const _LETTER_SOUNDS = {
    a:'ah',   e:'eh',   i:'ih',   o:'aw',   u:'uh',          // 母音：短音
    b:'buh',  c:'kuh',  d:'duh',  f:'fuh',  g:'guh',         // 子音
    h:'huh',  j:'juh',  k:'kuh',  l:'luh',  m:'muh',
    n:'nuh',  p:'puh',  q:'kwuh', r:'ruh',  s:'suh',
    t:'tuh',  v:'vuh',  w:'wuh',  x:'ksuh', y:'yuh',  z:'zuh',
  };

  /**
   * 拼音拼讀 + 中文意思，格式：
   *   banana → buh · ah · nuh · ah · nuh · ah → banana → 香蕉
   * 末尾再念一次完整單字，讓孩子把拼音連回正確發音
   */
  async function speakSpelled(word, translation) {
    await speakAsync(word, 'en-US', 0.72);               // 整個單字（稍慢清晰）
    await _delay(320);
    for (const ch of word.toLowerCase()) {
      const sound = _LETTER_SOUNDS[ch] || ch;            // 音素發音
      await speakAsync(sound, 'en-US', 0.68);
      await _delay(170);
    }
    await _delay(280);
    await speakAsync(word, 'en-US', 0.80);               // 再念一次整個單字（強化連結）
    await _delay(220);
    await speakChinese(translation);                     // 中文意思
  }

  // 子彈命中一般敵人：調性 pop（sine 急降）+ 雜訊 crunch（節流 55ms）
  let _lastHitTime = 0;
  function playBulletHit() {
    if (_muted) return;
    const now = Date.now();
    if (now - _lastHitTime < 55) return;
    _lastHitTime = now;
    const c = getCtx(); if (!c) return;
    const t = c.currentTime;

    // 調性 pop：sine 680→90Hz，快速起音 + 衰減
    const pop = c.createOscillator();
    const pg  = c.createGain();
    pop.type = 'sine';
    pop.frequency.setValueAtTime(680, t);
    pop.frequency.exponentialRampToValueAtTime(90, t + 0.075);
    pg.gain.setValueAtTime(0, t);
    pg.gain.linearRampToValueAtTime(0.28, t + 0.005);
    pg.gain.exponentialRampToValueAtTime(0.001, t + 0.085);
    pop.connect(pg); pg.connect(c.destination);
    pop.start(t); pop.stop(t + 0.10);

    // 雜訊 crunch：bandpass 1800Hz，增加衝擊質感
    const bufLen = Math.floor(c.sampleRate * 0.05);
    const buf = c.createBuffer(1, bufLen, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) d[i] = (Math.random()*2-1) * Math.pow(1 - i/bufLen, 1.6);
    const ns  = c.createBufferSource(); ns.buffer = buf;
    const flt = c.createBiquadFilter(); flt.type = 'bandpass'; flt.frequency.value = 1800; flt.Q.value = 1.2;
    const ng  = c.createGain(); ng.gain.setValueAtTime(0.18, t);
    ns.connect(flt); flt.connect(ng); ng.connect(c.destination);
    ns.start(t);
  }

  // 子彈命中 Boss：更厚重的低頻衝擊（獨立節流）
  let _lastBossHitTime = 0;
  function playBossHit() {
    if (_muted) return;
    const now = Date.now();
    if (now - _lastBossHitTime < 80) return;
    _lastBossHitTime = now;
    const c = getCtx(); if (!c) return;
    const t = c.currentTime;

    // 低頻 thud：sine 200→45Hz
    const thud = c.createOscillator();
    const tg   = c.createGain();
    thud.type = 'sine';
    thud.frequency.setValueAtTime(200, t);
    thud.frequency.exponentialRampToValueAtTime(45, t + 0.12);
    tg.gain.setValueAtTime(0, t);
    tg.gain.linearRampToValueAtTime(0.42, t + 0.008);
    tg.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
    thud.connect(tg); tg.connect(c.destination);
    thud.start(t); thud.stop(t + 0.16);

    // 中頻 crunch：sawtooth 300→75Hz
    const crunch = c.createOscillator();
    const cg     = c.createGain();
    crunch.type = 'sawtooth';
    crunch.frequency.setValueAtTime(300, t);
    crunch.frequency.exponentialRampToValueAtTime(75, t + 0.08);
    cg.gain.setValueAtTime(0, t);
    cg.gain.linearRampToValueAtTime(0.10, t + 0.006);
    cg.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
    crunch.connect(cg); cg.connect(c.destination);
    crunch.start(t); crunch.stop(t + 0.10);

    // 低通雜訊：衝擊感補全
    const bufLen = Math.floor(c.sampleRate * 0.06);
    const buf = c.createBuffer(1, bufLen, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) d[i] = (Math.random()*2-1) * Math.pow(1 - i/bufLen, 1.8);
    const ns  = c.createBufferSource(); ns.buffer = buf;
    const flt = c.createBiquadFilter(); flt.type = 'lowpass'; flt.frequency.value = 550;
    const ng  = c.createGain(); ng.gain.setValueAtTime(0.28, t);
    ns.connect(flt); flt.connect(ng); ng.connect(c.destination);
    ns.start(t);
  }

  // 敵人死亡：低頻爆破 + 氣流噪聲，比命中聲更豐滿
  function playEnemyDeath() {
    if (_muted) return;
    const c = getCtx(); if (!c) return;
    const t = c.currentTime;

    // 爆破 sweep：sine 380→55Hz
    const osc = c.createOscillator();
    const og  = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(380, t);
    osc.frequency.exponentialRampToValueAtTime(55, t + 0.18);
    og.gain.setValueAtTime(0, t);
    og.gain.linearRampToValueAtTime(0.38, t + 0.01);
    og.gain.exponentialRampToValueAtTime(0.001, t + 0.20);
    osc.connect(og); og.connect(c.destination);
    osc.start(t); osc.stop(t + 0.22);

    // 氣流噪聲：bandpass 900Hz，擴散感
    const bufLen = Math.floor(c.sampleRate * 0.08);
    const buf = c.createBuffer(1, bufLen, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) d[i] = (Math.random()*2-1) * Math.pow(1 - i/bufLen, 2.5);
    const ns  = c.createBufferSource(); ns.buffer = buf;
    const flt = c.createBiquadFilter(); flt.type = 'bandpass'; flt.frequency.value = 900; flt.Q.value = 0.8;
    const ng  = c.createGain(); ng.gain.setValueAtTime(0.22, t);
    ns.connect(flt); flt.connect(ng); ng.connect(c.destination);
    ns.start(t);
  }

  // 升級音效
  function playLevelUp() {
    if (_muted) return;
    const c = getCtx(); if (!c) return;
    const notes = [523, 659, 784, 1047];
    notes.forEach((freq, i) => {
      const osc = c.createOscillator(); const g = c.createGain();
      osc.type = 'triangle'; osc.frequency.value = freq;
      const t = c.currentTime + i * 0.1;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.4, t+0.04);
      g.gain.exponentialRampToValueAtTime(0.001, t+0.45);
      osc.connect(g); g.connect(c.destination);
      osc.start(t); osc.stop(t+0.5);
    });
  }

  // 玩家受傷
  function playPlayerHit() {
    if (_muted) return;
    const c = getCtx(); if (!c) return;
    const osc = c.createOscillator(); const g = c.createGain();
    osc.type = 'sawtooth'; osc.frequency.setValueAtTime(220, c.currentTime);
    osc.frequency.exponentialRampToValueAtTime(60, c.currentTime+0.25);
    g.gain.setValueAtTime(0.35, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime+0.28);
    osc.connect(g); g.connect(c.destination);
    osc.start(); osc.stop(c.currentTime+0.3);
  }

  // 遊戲結束
  function playGameOver() {
    if (_muted) return;
    const c = getCtx(); if (!c) return;
    const notes = [392, 330, 262, 196];
    let t = c.currentTime;
    notes.forEach(freq => {
      const osc = c.createOscillator(); const g = c.createGain();
      osc.type = 'sine'; osc.frequency.value = freq;
      g.gain.setValueAtTime(0.3, t); g.gain.exponentialRampToValueAtTime(0.001, t+0.5);
      osc.connect(g); g.connect(c.destination);
      osc.start(t); osc.stop(t+0.55); t += 0.24;
    });
  }

  // ── 背景音樂：<audio> 元素 + createMediaElementSource ────────────
  // ── 背景音樂：<audio> 元素直接播放 MP3 ──────────────────────────

  // preloadBgm：預先建立 <audio> 元素，讓瀏覽器開始緩存
  function preloadBgm() {
    _getOrCreateAudio('bgm-menu',   'assets/audio/bgm_menu.mp3');
    _getOrCreateAudio('bgm-normal', 'assets/audio/bgm_normal.mp3');
    _getOrCreateAudio('bgm-boss',   'assets/audio/bgm_boss.mp3');
  }

  // ── 主音量節點（mute / TTS duck 用）──────────────────────────────
  let _bgMasterGain = null;
  function _getBgMasterGain() {
    if (_bgMasterGain) return _bgMasterGain;
    const c = getCtx(); if (!c) return null;
    _bgMasterGain = c.createGain();
    _bgMasterGain.gain.value = _muted ? 0 : 1;
    _bgMasterGain.connect(c.destination);
    return _bgMasterGain;
  }

  let _bossBgMasterGain = null;
  function _getBossBgGain() {
    if (_bossBgMasterGain) return _bossBgMasterGain;
    const c = getCtx(); if (!c) return null;
    _bossBgMasterGain = c.createGain();
    _bossBgMasterGain.gain.value = 0;
    _bossBgMasterGain.connect(c.destination);
    return _bossBgMasterGain;
  }

  // ── MP3 BGM 播放器（通用）──────────────────────────────────────────
  let _menuAudioEl = null, _normalAudioEl = null, _bossAudioEl = null;

  function _getOrCreateAudio(id, src) {
    let el = document.getElementById(id);
    if (!el) {
      el = document.createElement('audio');
      el.id = id; el.src = src; el.loop = true;
      el.preload = 'auto'; el.style.display = 'none';
      document.body.appendChild(el);
    }
    return el;
  }

  function _stopAllBgm() {
    [_menuAudioEl, _normalAudioEl, _bossAudioEl].forEach(el => {
      if (el) { el.pause(); el.currentTime = 0; }
    });
  }

  function _playAudioEl(el) {
    if (!el) return;
    el.volume = _muted ? 0 : 0.75;
    el.currentTime = 0;
    const ctx = getCtx();
    const tryPlay = () => el.play().catch(() => {});
    if (ctx && ctx.state === 'suspended') ctx.resume().then(tryPlay);
    else tryPlay();
  }

  // ── 首頁 BGM ──────────────────────────────────────────────────────
  let _menuBgPlaying = false;

  function playMenuBgMusic() {
    if (_menuBgPlaying) return;
    _stopAllBgm();
    _bgPlaying = false; _bossBgPlaying = false; _menuBgPlaying = true;
    _menuAudioEl = _getOrCreateAudio('bgm-menu', 'assets/audio/bgm_menu.mp3');
    _playAudioEl(_menuAudioEl);
  }

  function stopMenuBgMusic() {
    _menuBgPlaying = false;
    if (_menuAudioEl) { _menuAudioEl.pause(); _menuAudioEl.currentTime = 0; }
  }

  // ── 普通 BGM ──────────────────────────────────────────────────────
  let _bgPlaying = false;
  let _bgTimeoutId = null;

  function playBgMusic() {
    if (_bgPlaying) return;
    _stopAllBgm();
    _menuBgPlaying = false; _bossBgPlaying = false; _bgPlaying = true;
    _normalAudioEl = _getOrCreateAudio('bgm-normal', 'assets/audio/bgm_normal.mp3');
    _playAudioEl(_normalAudioEl);
  }

  function stopBgMusic() {
    _bgPlaying = false;
    if (_bgTimeoutId) { clearTimeout(_bgTimeoutId); _bgTimeoutId = null; }
    if (_normalAudioEl) { _normalAudioEl.pause(); _normalAudioEl.currentTime = 0; }
  }

  // ── Boss BGM ──────────────────────────────────────────────────────
  let _bossBgPlaying = false;
  let _bossBgTimeoutId = null;

  function playBossBgMusic() {
    if (_bossBgPlaying) return;
    _stopAllBgm();
    _menuBgPlaying = false; _bgPlaying = false; _bossBgPlaying = true;
    _bossAudioEl = _getOrCreateAudio('bgm-boss', 'assets/audio/bgm_boss.mp3');
    _playAudioEl(_bossAudioEl);
  }

  function stopBossBgMusic() {
    if (!_bossBgPlaying) return;
    _bossBgPlaying = false;
    if (_bossBgTimeoutId) { clearTimeout(_bossBgTimeoutId); _bossBgTimeoutId = null; }
    if (_bossAudioEl) { _bossAudioEl.pause(); _bossAudioEl.currentTime = 0; }
    setTimeout(() => { if (!_bossBgPlaying) playBgMusic(); }, 200);
  }

  // 答題期間暫停 BGM，避免與 TTS 互搶干擾
  function pauseAllBgm() {
    [_menuAudioEl, _normalAudioEl, _bossAudioEl].forEach(el => {
      if (el && !el.paused) el.pause();
    });
  }

  // 答題結束後恢復當前 BGM（依目前播放狀態決定恢復哪一首）
  function resumeCurrentBgm() {
    if (_muted) return;
    const el = _menuBgPlaying ? _menuAudioEl
             : _bossBgPlaying ? _bossAudioEl
             : _bgPlaying     ? _normalAudioEl : null;
    if (el) el.play().catch(() => {});
  }

  return {
    playShoot, playHit, playMiss, playComboBreak, playVictory, playClick, playPop,
    speak, speakAsync, speakChinese, speakSpelled,
    playEnemyDeath, playLevelUp, playPlayerHit, playGameOver,
    playMenuBgMusic, stopMenuBgMusic,
    playBgMusic, stopBgMusic, pauseAllBgm, resumeCurrentBgm,
    initVoices, playBulletHit, playBossHit,
    playBossBgMusic, stopBossBgMusic, preloadBgm,
    toggleMute, isMuted
  };
})();
