/* ════════════════════════════════════════════
   game.js — 主遊戲引擎
   ════════════════════════════════════════════ */

const Game = (() => {
  // ── Canvas setup（原生解析度，以高解析設計，超出上限才縮）──
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');
  let _dpr = 1; // device pixel ratio
  let gW = 1280, gH = 720; // 邏輯座標（16:9 基準）
  let autoLowPerf = false, lowFpsStreak = 0; // 掉幀自動降載

  function resizeCanvas() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    // 計算 16:9 比例下的最佳尺寸
    const targetAspect = 1280 / 720;
    const windowAspect = vw / vh;

    let cssW, cssH;
    if (windowAspect > targetAspect) {
      // 視窗太寬：以高度為準縮放
      cssH = vh;
      cssW = vh * targetAspect;
    } else {
      // 視窗太窄：以寬度為準縮放
      cssW = vw;
      cssH = vw / targetAspect;
    }

    // 邏輯座標維持 1280x720，但實體畫布解析度依實際顯示寬度與 DPR 自動提高（最高 2.5x）
    // 確保在 1080p / 2K 螢幕與 Retina 手機上達到 1:1 銳利畫質
    gW = 1280;
    gH = 720;
    const deviceDpr = window.devicePixelRatio || 1;
    const dprCap = autoLowPerf ? 1.25 : 2.5;
    _dpr = Math.min(Math.max(deviceDpr, (cssW * deviceDpr) / gW), dprCap);

    const cssLeft = Math.round((vw - cssW) / 2);
    const cssTop  = Math.round((vh - cssH) / 2);

    // Physical canvas = logical × _dpr
    canvas.width  = Math.round(gW * _dpr);
    canvas.height = Math.round(gH * _dpr);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    // CSS 尺寸與位置（保持 16:9 置中）
    canvas.style.width  = cssW    + 'px';
    canvas.style.height = cssH    + 'px';
    canvas.style.left   = cssLeft + 'px';
    canvas.style.top    = cssTop  + 'px';
    
    // CSS vars for overlays
    const r = document.documentElement.style;
    r.setProperty('--gx', cssLeft + 'px');
    r.setProperty('--gy', cssTop  + 'px');
    r.setProperty('--gw', cssW    + 'px');
    r.setProperty('--gh', cssH    + 'px');
    
    // 同步 Three.js FX 畫布尺寸
    if (typeof FX3D !== 'undefined') FX3D.resize(cssLeft, cssTop, cssW, cssH, _dpr);

    // 動態量測 HUD 高度（轉換回邏輯座標比例）
    const hudEl = document.getElementById('hud');
    const actualHudH = hudEl ? hudEl.offsetHeight : 88;
    // 邏輯座標中的 HUD 安全距離 = 實際像素 * (邏輯高度 / CSS 高度)
    HUD_SAFE = Math.max(60, Math.round(actualHudH * (gH / cssH)));
  }
  // 設定真實可視高度 CSS 變數（修正 iOS Safari vh 包含工具列的問題）
  function updateSvh() {
    const svh = window.innerHeight * 0.01;
    document.documentElement.style.setProperty('--svh', `${svh}px`);
  }
  updateSvh();
  window.addEventListener('resize', () => { resizeCanvas(); updateSvh(); });

  // ── HUD 頂部安全邊距（避免遊戲物件被頂部 HUD 覆蓋）─────
  let HUD_SAFE = 88; // HUD 頂部安全邊距（CSS px），由 resizeCanvas() 動態量測更新

  if (typeof FX3D !== 'undefined') FX3D.init(document.getElementById('fx-canvas'));
  resizeCanvas();

  // ── State ───────────────────────────────────
  let state = 'MENU'; // MENU | PLAYING | QUIZ | UPGRADING | GAMEOVER | GAMECLEAR | PAUSED | EVOLVING | BOSS_WARNING | BOSS_VICTORY
  const MAX_LEVEL = 60;
  let chosenLevel = 'elementary';
  let stateBeforePause = 'PLAYING'; // state to restore on resume

  // ── Ocean decoration (screen-space, init per game) ─────────
  let seaweeds = [], bubbles = [], corals = [], particles = [];

  function buildCoralSprite(color, size, type) {
    const pad = 16;
    const w = Math.ceil(size * 2.8 + pad * 2);
    const h = Math.ceil(size * 2.6 + pad * 2);
    const hi = 2; // 2x Retina 離線快取
    const c = document.createElement('canvas');
    c.width = w * hi;
    c.height = h * hi;
    const g = c.getContext('2d');
    g.scale(hi, hi);
    const cx = w / 2;
    const baseY = h - pad;
    g.lineCap = 'round';
    g.lineJoin = 'round';

    // 底部礁石底座
    const rockGrad = g.createLinearGradient(cx, baseY - size * 0.35, cx, baseY + 6);
    rockGrad.addColorStop(0, 'rgba(30, 58, 92, 0.92)');
    rockGrad.addColorStop(1, 'rgba(10, 24, 48, 0.95)');
    g.fillStyle = rockGrad;
    g.beginPath();
    g.ellipse(cx, baseY - 2, size * 0.72, size * 0.24, 0, 0, Math.PI * 2);
    g.fill();

    if (type === 0) {
      // 柔和分枝鹿角珊瑚（圓潤有機曲線 + 亮點尖端）
      const drawBranch = (x0, y0, x1, y1, cx1, cy1, thick) => {
        const grad = g.createLinearGradient(x0, y0, x1, y1);
        grad.addColorStop(0, 'rgba(20, 45, 78, 0.85)');
        grad.addColorStop(0.45, color.mid);
        grad.addColorStop(1, color.tip);
        g.strokeStyle = grad;
        g.lineWidth = thick;
        g.beginPath();
        g.moveTo(x0, y0);
        g.quadraticCurveTo(cx1, cy1, x1, y1);
        g.stroke();

        // 尖端微光
        g.fillStyle = color.glow;
        g.beginPath();
        g.arc(x1, y1, thick * 0.55, 0, Math.PI * 2);
        g.fill();
      };
      drawBranch(cx, baseY - 4, cx - size * 0.15, baseY - size * 1.45, cx - size * 0.25, baseY - size * 0.8, size * 0.24);
      drawBranch(cx - size * 0.08, baseY - size * 0.55, cx - size * 0.75, baseY - size * 1.18, cx - size * 0.52, baseY - size * 0.72, size * 0.18);
      drawBranch(cx + size * 0.04, baseY - size * 0.45, cx + size * 0.68, baseY - size * 1.25, cx + size * 0.48, baseY - size * 0.68, size * 0.2);
      drawBranch(cx + size * 0.35, baseY - size * 0.88, cx + size * 0.85, baseY - size * 0.75, cx + size * 0.62, baseY - size * 0.92, size * 0.14);
      drawBranch(cx - size * 0.42, baseY - size * 0.85, cx - size * 0.25, baseY - size * 1.35, cx - size * 0.48, baseY - size * 1.15, size * 0.14);
    } else if (type === 1) {
      // 扇形海扇珊瑚（柔美半透明扇葉 + 細緻葉脈）
      const fanGrad = g.createRadialGradient(cx, baseY - 4, size * 0.15, cx, baseY - size * 0.65, size * 1.25);
      fanGrad.addColorStop(0, color.mid);
      fanGrad.addColorStop(0.75, color.tip);
      fanGrad.addColorStop(1, 'rgba(255,255,255,0.12)');
      g.fillStyle = fanGrad;
      g.beginPath();
      g.moveTo(cx, baseY - 4);
      g.bezierCurveTo(cx - size * 1.15, baseY - size * 0.55, cx - size * 0.95, baseY - size * 1.48, cx, baseY - size * 1.52);
      g.bezierCurveTo(cx + size * 0.95, baseY - size * 1.48, cx + size * 1.15, baseY - size * 0.55, cx, baseY - 4);
      g.closePath();
      g.globalAlpha = 0.78;
      g.fill();
      g.globalAlpha = 0.45;
      g.strokeStyle = color.glow;
      g.lineWidth = 1.4;
      for (let i = -3; i <= 3; i++) {
        const ang = -Math.PI / 2 + i * 0.26;
        g.beginPath();
        g.moveTo(cx, baseY - 6);
        g.quadraticCurveTo(cx + Math.cos(ang) * size * 0.55, baseY + Math.sin(ang) * size * 0.7, cx + Math.cos(ang) * size * 1.05, baseY + Math.sin(ang) * size * 1.18);
        g.stroke();
      }
      g.globalAlpha = 1;
    } else {
      // 珍珠扇貝（溫潤貝殼漸層 + 放射肋紋）
      const sSize = size * 0.85;
      const shellGrad = g.createRadialGradient(cx - sSize * 0.15, baseY - sSize * 0.65, sSize * 0.1, cx, baseY - sSize * 0.35, sSize * 1.1);
      shellGrad.addColorStop(0, '#fff7ed');
      shellGrad.addColorStop(0.5, color.tip);
      shellGrad.addColorStop(1, color.mid);
      g.fillStyle = shellGrad;
      g.beginPath();
      g.moveTo(cx - sSize * 0.28, baseY - 2);
      g.bezierCurveTo(cx - sSize * 1.05, baseY - sSize * 0.35, cx - sSize * 0.85, baseY - sSize * 1.18, cx, baseY - sSize * 1.18);
      g.bezierCurveTo(cx + sSize * 0.85, baseY - sSize * 1.18, cx + sSize * 1.05, baseY - sSize * 0.35, cx + sSize * 0.28, baseY - 2);
      g.closePath();
      g.fill();

      g.strokeStyle = 'rgba(15, 23, 42, 0.22)';
      g.lineWidth = 1.2;
      for (let i = -3; i <= 3; i++) {
        g.beginPath();
        g.moveTo(cx + i * sSize * 0.06, baseY - 3);
        g.lineTo(cx + i * sSize * 0.24, baseY - sSize * 1.02);
        g.stroke();
      }
    }
    return { canvas: c, w, h, cx, baseY };
  }

  function initDecorations() {
    const W = gW, H = gH;
    const swPalettes = [
      { base: 'rgba(12, 74, 78, 0.78)',  tip: 'rgba(45, 212, 191, 0.78)' },
      { base: 'rgba(14, 92, 72, 0.78)',  tip: 'rgba(52, 211, 153, 0.75)' },
      { base: 'rgba(18, 68, 96, 0.78)',  tip: 'rgba(56, 189, 248, 0.72)' },
    ];
    seaweeds = Array.from({length: 13}, (_, i) => ({
      x: W * (0.04 + 0.92 * (i / 12)) + (Math.random() - 0.5) * 48,
      y: H - 4 - Math.random() * 14,
      height: 50 + Math.random() * 68,
      phase: Math.random() * Math.PI * 2,
      palette: swPalettes[i % swPalettes.length],
      width: 9 + Math.random() * 6,
      blades: 2 + (i % 2),
      flipX: Math.random() < 0.5,
      alpha: 0.72 + Math.random() * 0.22,
    }));
    bubbles = Array.from({length: 38}, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: 2 + Math.random() * 5,
      speed: 14 + Math.random() * 26,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.18 + Math.random() * 0.25,
    }));
    const coralPalettes = [
      { mid: '#fb7185', tip: '#fda4af', glow: 'rgba(255, 228, 230, 0.85)' }, // 珊瑚粉
      { mid: '#f59e0b', tip: '#fcd34d', glow: 'rgba(254, 243, 199, 0.85)' }, // 暖金橘
      { mid: '#a78bfa', tip: '#ddd6fe', glow: 'rgba(237, 233, 254, 0.85)' }, // 薰衣草紫
      { mid: '#2dd4bf', tip: '#99f6e4', glow: 'rgba(204, 251, 241, 0.85)' }, // 翡翠青
    ];
    // 6 種珊瑚/海葵/貝殼/海星/寶箱混合排列，分成遠景與前景兩層
    const decorTypes = [
      { key: 'decor_coral',        minSz: 64, maxSz: 92 },
      { key: 'decor_coral_purple', minSz: 66, maxSz: 94 },
      { key: 'decor_anemone',      minSz: 54, maxSz: 78 },
      { key: 'decor_shell',        minSz: 48, maxSz: 68 },
      { key: 'decor_starfish',     minSz: 42, maxSz: 60 },
    ];
    // 洗牌後錯落配置 14 個海床裝飾（含 1 個沉海小寶箱）
    const treasureIdx = 2 + Math.floor(Math.random() * 9);
    corals = Array.from({length: 14}, (_, i) => {
      const isBack = (i % 3 === 0);
      const isTreasure = (i === treasureIdx);
      const spec = isTreasure
        ? { key: 'decor_treasure', minSz: 66, maxSz: 80 }
        : decorTypes[(i * 3 + Math.floor(Math.random() * 2)) % decorTypes.length];
      const baseSz = spec.minSz + Math.random() * (spec.maxSz - spec.minSz);
      const size = 18 + Math.random() * 14;
      const type = i % 3;
      const pal = coralPalettes[i % coralPalettes.length];
      return {
        x: W * (0.04 + 0.92 * (i / 13)) + (Math.random() - 0.5) * 42,
        y: isBack ? (H - 16 - Math.random() * 14) : (H - 2 - Math.random() * 10),
        spriteKey: spec.key,
        dispSize: isBack ? baseSz * 0.78 : baseSz,
        alpha: isBack ? 0.62 : 0.94,
        back: isBack,
        flipX: Math.random() < 0.5,
        sprite: buildCoralSprite(pal, size, type),
      };
    });
    // 浮游粒子（浮游生物光點）
    particles = Array.from({length: 45}, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: 0.8 + Math.random() * 1.4,
      vx: (Math.random() - 0.5) * 7,
      vy: -2 - Math.random() * 4,
      alpha: 0.12 + Math.random() * 0.22,
      phase: Math.random() * Math.PI * 2,
    }));
  }

  let player, enemies, bullets, bossBullets, gems, items, floatTexts, deathEffects, hitEffects, lightningEffects;
  let pendingItemType = null;
  let gameTime, kills, xp, xpToNext, playerLevel;
  let pendingLevelUps = 0; // 待處理升級佇列
  let spawnTimer, spawnInterval, diffTimer, diffStep;
  let bossHpBonus;
  let maxEnemies; // 動態上限（隨進化增加）
  let enemyIdCounter;
  let lastTimestamp;
  let rafId;
  let _bgDt = 1 / 60; // 傳給 drawBackground 的 dt（各 loop 每幀更新）

  // ── Performance (Task 3) ─────────────────────
  const MAX_BULLETS = 150;  // 全場子彈上限
  const MAX_GEMS    = 200;  // XP 寶石上限
  let gemMergeTimer = 0;    // 寶石合併計時器
  let fpsCount = 0, fpsTimer = 0, fpsDisplay = 0, showFps = false; // FPS 計數器
  let shakeTime = 0, shakeDuration = 0, shakeIntensity = 0; // 螢幕震動
  let swimTrailTimer = 0;

  function triggerShake(intensity = 5, duration = 0.18) {
    shakeIntensity = Math.max(shakeIntensity, intensity);
    shakeDuration = Math.max(shakeDuration, duration);
    shakeTime = shakeDuration;
  }

  let evolutionAnim = null;  // 變身動畫狀態
  let lastEvolutionShown = 0; // 已播放變身動畫的最高等級門檻

  // ── Boss System ─────────────────────────────
  let currentBoss = null;     // 當前大魔王實體（null = 無）
  let bossActive = false;     // 大魔王戰鬥中
  let lastBossShown = 0;      // 已觸發大魔王的最高等級
  let bossWarningAnim = null; // 警告動畫狀態
  let bossVictoryAnim = null; // 勝利動畫狀態

  // ── Input ───────────────────────────────────
  // 屏蔽右鍵選單（遊戲中避免誤觸）
  document.addEventListener('contextmenu', e => e.preventDefault());

  const keys = {};
  const ARROW_KEYS = new Set(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown']);
  window.addEventListener('keydown', e => {
    keys[e.code] = true;
    if (ARROW_KEYS.has(e.code)) e.preventDefault(); // prevent page scroll
  });
  window.addEventListener('keyup', e => { keys[e.code] = false; });

  // Touch joystick
  let joyActive = false, joyTouchId = null;
  let joyBaseX = 0, joyBaseY = 0, joyDx = 0, joyDy = 0;
  const JOY_MAX = 50;

  const joyZone = document.getElementById('joystick-zone');
  const joyBase = document.getElementById('joystick-base');
  const joyKnob = document.getElementById('joystick-knob');

  function setupTouch() {
    // 防止手機瀏覽器雙擊放大 (double-tap zoom) 與手勢縮放
    document.addEventListener('dblclick', e => {
      e.preventDefault();
    }, { passive: false });

    const preventGesture = e => { e.preventDefault(); };
    document.addEventListener('gesturestart', preventGesture, { passive: false });
    document.addEventListener('gesturechange', preventGesture, { passive: false });

    let lastTouchEnd = 0;
    document.addEventListener('touchend', e => {
      const now = Date.now();
      if (now - lastTouchEnd <= 300) {
        // 保留按鈕、連結與表單元件的 click 事件，其餘區域雙擊一律阻擋預設放大
        if (!e.target.closest('button, a, input, textarea, select, label')) {
          e.preventDefault();
        }
      }
      lastTouchEnd = now;
    }, { passive: false });

    // 動態搖桿：capture phase 綁 window，iOS Safari 也能全螢幕觸發
    window.addEventListener('touchstart', e => {
      // 如果點到 UI 按鈕（HUD、overlay）就不啟動搖桿
      if (e.target.closest('#hud, .overlay, #joystick-base')) return;
      // 只在遊戲進行中啟動
      if (!joyZone || joyZone.classList.contains('hidden')) return;
      e.preventDefault();
      const t = e.changedTouches[0];
      joyTouchId = t.identifier; joyActive = true;
      joyBaseX = t.clientX; joyBaseY = t.clientY;
      joyBase.style.left = joyBaseX + 'px';
      joyBase.style.top  = joyBaseY + 'px';
      joyBase.classList.add('active');
      centerKnob();
    }, { passive: false, capture: true });

    window.addEventListener('touchmove', e => {
      if (!joyActive) return;
      e.preventDefault();
      for (const t of e.changedTouches) {
        if (t.identifier === joyTouchId) updateJoy(t.clientX, t.clientY);
      }
    }, { passive: false, capture: true });

    const endJoy = e => {
      for (const t of e.changedTouches) {
        if (t.identifier === joyTouchId) {
          joyActive = false; joyDx = 0; joyDy = 0;
          centerKnob();
          joyBase.classList.remove('active');
        }
      }
    };
    window.addEventListener('touchend', endJoy, { capture: true });
    window.addEventListener('touchcancel', endJoy, { capture: true });
  }

  function updateJoy(cx, cy) {
    let dx = cx - joyBaseX, dy = cy - joyBaseY;
    const dist = Math.sqrt(dx*dx + dy*dy);
    if (dist > JOY_MAX) { dx = dx/dist*JOY_MAX; dy = dy/dist*JOY_MAX; }
    joyDx = dx/JOY_MAX; joyDy = dy/JOY_MAX;
    joyKnob.style.transform = `translate(${dx}px, ${dy}px)`;
  }

  function centerKnob() { joyKnob.style.transform = 'translate(0,0)'; }

  function getInputVec() {
    let vx = 0, vy = 0;
    if (keys['ArrowLeft']  || keys['KeyA']) vx -= 1;
    if (keys['ArrowRight'] || keys['KeyD']) vx += 1;
    if (keys['ArrowUp']    || keys['KeyW']) vy -= 1;
    if (keys['ArrowDown']  || keys['KeyS']) vy += 1;
    if (joyActive) { vx += joyDx; vy += joyDy; }
    return { vx, vy };
  }

  // ── Game Init ───────────────────────────────
  function startGame(level) {
    if (window.NickBlogProgress) window.NickBlogProgress.record('english-word-game', { event: 'start' });
    chosenLevel = level;
    initDecorations();
    player = new Player(gW / 2, gH / 2);
    enemies = []; bullets = []; bossBullets = []; gems = []; items = []; floatTexts = [];
    deathEffects = []; hitEffects = []; lightningEffects = [];
    gameTime = 0; kills = 0; xp = 0; playerLevel = 1;
    // 固定 800×600 畫布，直接使用 Config 上限（不再依螢幕面積縮放）
    maxEnemies = Config.DIFFICULTY.maxEnemies;
    evolutionAnim = null; lastEvolutionShown = 0;
    currentBoss = null; bossActive = false; lastBossShown = 0;
    bossWarningAnim = null; bossVictoryAnim = null;
    xpToNext = Config.XP_TABLE[0];
    spawnInterval = Config.DIFFICULTY.baseSpawnInterval;
    spawnTimer = spawnInterval;
    diffTimer = 0; diffStep = 0; bossHpBonus = 0; pendingLevelUps = 0;
    enemyIdCounter = 0;
    gemMergeTimer = 0; fpsCount = 0; fpsTimer = 0; fpsDisplay = 0;
    Upgrades.reset();
    Quiz.resetUsed();
    if (typeof FX3D !== 'undefined') {
      FX3D.clearEffects();
      FX3D.setBossMode(false);
    }

    showEl('hud');
    hideEl('screen-menu'); hideEl('quiz-overlay');
    hideEl('upgrade-overlay'); hideEl('screen-gameover'); hideEl('screen-gameclear');
    hideEl('pause-overlay'); hideEl('word-reveal');
    hideEl('custom-word-panel');
    document.getElementById('boss-hpbar').classList.add('hidden');
    showEl('joystick-zone');
    updateHUD();

    Audio.stopMenuBgMusic();
    Audio.playBgMusic();
    state = 'PLAYING';
    lastTimestamp = performance.now();
    if (rafId) cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(loop);
  }

  // ── Pause ────────────────────────────────────
  function togglePause() {
    if (state === 'PLAYING') {
      stateBeforePause = state;
      state = 'PAUSED';
      cancelAnimationFrame(rafId);
      Audio.stopBgMusic();
      document.getElementById('btn-pause').textContent = '▶';
      showEl('pause-overlay');
    } else if (state === 'PAUSED') {
      state = stateBeforePause;
      Audio.playBgMusic();
      document.getElementById('btn-pause').textContent = '⏸';
      hideEl('pause-overlay');
      lastTimestamp = performance.now();
      rafId = requestAnimationFrame(loop);
    }
  }

  // ── Game Loop (requestAnimationFrame，限制 60fps) ──
  const TARGET_FRAME_MS = 1000 / 60; // ≈16.67ms
  function loop(timestamp) {
    ctx.setTransform(_dpr, 0, 0, _dpr, 0, 0);
    if (state !== 'PLAYING') return;
    // 若螢幕更新率超過 60Hz，跳過多餘的幀以節省效能
    if (timestamp - lastTimestamp < TARGET_FRAME_MS * 0.9) {
      rafId = requestAnimationFrame(loop);
      return;
    }
    const dt = Math.min((timestamp - lastTimestamp) / 1000, 0.05);
    lastTimestamp = timestamp;
    _bgDt = dt;

    // FPS 計數與低幀率自動調適（連續 2 秒低於 36 FPS 自動降載保護流暢度）
    fpsCount++;
    fpsTimer += dt;
    if (fpsTimer >= 1) {
      fpsDisplay = fpsCount;
      fpsCount = 0;
      fpsTimer -= 1;
      if (fpsDisplay < 36) {
        lowFpsStreak++;
        if (lowFpsStreak >= 2 && !autoLowPerf) {
          autoLowPerf = true;
          resizeCanvas();
        }
      } else {
        lowFpsStreak = 0;
      }
    }

    update(dt);
    render();

    rafId = requestAnimationFrame(loop);
  }

  function update(dt) {
    gameTime += dt;
    diffTimer += dt;

    // Difficulty scaling
    if (diffTimer >= Config.DIFFICULTY.interval) {
      diffTimer -= Config.DIFFICULTY.interval; diffStep++;
      spawnInterval = Math.max(Config.DIFFICULTY.minSpawnInterval, spawnInterval * Config.DIFFICULTY.spawnMultiplier);
      bossHpBonus++;
    }

    // Input
    const { vx, vy } = getInputVec();
    player.update(dt, vx, vy);
    if (shakeTime > 0) {
      shakeTime = Math.max(0, shakeTime - dt);
      if (shakeTime === 0) shakeIntensity = 0;
    }
    if ((Math.abs(vx) > 0.1 || Math.abs(vy) > 0.1) && !isLowPerf()) {
      swimTrailTimer += dt;
      if (swimTrailTimer >= 0.095) {
        swimTrailTimer = 0;
        if (typeof FX3D !== 'undefined') {
          FX3D.trail(player.x - player.facing * 16, player.y + 6, '#7dd3fc', 12);
        }
      }
    }
    // Clamp player to screen bounds（頂部保留 HUD_SAFE 避免被頂部 HUD 遮住）
    const pr = player.radius;
    player.x = Math.max(pr, Math.min(gW - pr, player.x));
    player.y = Math.max(pr + HUD_SAFE, Math.min(gH - pr, player.y));

    // Spawn enemies
    // 批次規則：依玩家等級，Lv1~9=1隻, Lv10~19=2隻, Lv20+=3隻
    // 低等級（Lv1~3）生怪間距延長 40%；Boss 戰期間暫停普通怪物生成
    spawnTimer -= dt * 1000;
    if (!bossActive && spawnTimer <= 0 && enemies.length < maxEnemies) {
      spawnTimer = spawnInterval * (playerLevel <= 3 ? 1.4 : 1.0);
      const batch = Math.min(3, 1 + Math.floor(playerLevel / 10));
      for (let _i = 0; _i < batch && enemies.length < maxEnemies; _i++) spawnEnemy();
    }

    // Apply slowaura: reset each enemy to baseSpeed, then slow if within radius
    if (player.slowRadius > 0) {
      const auraTick = player.auraTickTimer <= 0;
      if (auraTick) player.auraTickTimer = 1000;
      for (const e of enemies) {
        const dx = e.x - player.x, dy = e.y - player.y;
        const inRange = Math.sqrt(dx*dx + dy*dy) < player.slowRadius;
        e.speed = inRange ? e.baseSpeed * player.slowFactor : e.baseSpeed;
        if (inRange && auraTick && player.auraDamage > 0) {
          e.takeDamage(player.auraDamage);
          if (e.dead) onEnemyDead(e); else addHitEffect(e.x, e.y);
        }
      }
      // Boss 也受氣場影響
      if (bossActive && currentBoss && !currentBoss.dead) {
        const dx = currentBoss.x - player.x, dy = currentBoss.y - player.y;
        const inRange = Math.sqrt(dx*dx + dy*dy) < player.slowRadius;
        if (inRange) {
          currentBoss.speed = currentBoss.baseSpeed * player.slowFactor;
          if (auraTick && player.auraDamage > 0) {
            currentBoss.takeDamage(player.auraDamage);
            if (currentBoss.dead) { onBossDefeated(); return; }
            else addHitEffect(currentBoss.x, currentBoss.y);
          }
        } else {
          currentBoss.speed = currentBoss.baseSpeed;
        }
      }
    }

    // Update enemies
    for (const e of enemies) e.update(dt, player.x, player.y);

    // Update boss
    if (bossActive && currentBoss && !currentBoss.dead) {
      currentBoss.update(dt, player.x, player.y, gW, gH);
      // 大魔王射擊
      updateBossShooting(dt);

    }

    // 更新大魔王子彈（移動 + 追蹤 + 邊界消除）
    for (const bb of bossBullets) {
      if (bb.dead) continue;
      if (typeof FX3D !== 'undefined' && !isLowPerf() && Math.random() < 0.32) {
        FX3D.trail(bb.x, bb.y, bb.isHomingBoss ? '#fb923c' : '#f43f5e', 13);
      }
      if (bb.isHomingBoss) {
        const dx = player.x - bb.x, dy = player.y - bb.y;
        const len = Math.sqrt(dx * dx + dy * dy);
        if (len > 0) {
          const tx = dx / len, ty = dy / len;
          const currLen = Math.sqrt(bb.vx * bb.vx + bb.vy * bb.vy);
          const turn = Math.min(0.9 * dt, 1); // 緩慢轉向（兒童友善）
          bb.vx = bb.vx / currLen * (1 - turn) + tx * turn;
          bb.vy = bb.vy / currLen * (1 - turn) + ty * turn;
          const newLen = Math.sqrt(bb.vx * bb.vx + bb.vy * bb.vy);
          if (newLen > 0) { bb.vx = bb.vx / newLen * currLen; bb.vy = bb.vy / newLen * currLen; }
        }
      }
      bb.x += bb.vx * dt;
      bb.y += bb.vy * dt;
      if (bb.x < -80 || bb.x > gW + 80 || bb.y < -80 || bb.y > gH + 80) bb.dead = true;
    }

    // 大魔王子彈 vs 玩家碰撞
    for (const bb of bossBullets) {
      if (bb.dead) continue;
      const dx = bb.x - player.x, dy = bb.y - player.y;
      if (Math.sqrt(dx * dx + dy * dy) < bb.radius + player.radius) {
        bb.dead = true;
        if (player.takeDamage(1)) {
          Audio.playPlayerHit();
          triggerShake(5, 0.18);
          updateHUD();
        }
      }
    }
    bossBullets = bossBullets.filter(bb => !bb.dead);

    // Auto-shoot（有敵人或有 Boss 時才射擊）
    if (player.canShoot() && (enemies.length > 0 || (bossActive && currentBoss && !currentBoss.dead))) {
      player.resetShootTimer();
      shoot();
    }

    // Burst skill: fire 360° ring every 8 seconds
    if (player.hasBurst) {
      player.burstTimer += dt;
      if (player.burstTimer >= 8) {
        player.burstTimer -= 8;
        fireBurst();
      }
    }

    // Update bullets (center bullet homing only)
    for (const b of bullets) {
      if (!b.dead && typeof FX3D !== 'undefined' && !isLowPerf() && Math.random() < 0.28) {
        FX3D.trail(b.x, b.y, b.isFreeze ? '#67e8f9' : '#38bdf8', 11);
      }
      if (b.homing && !b.dead) {
        let nearest = null, nearDist = Infinity;
        for (const e of enemies) {
          if (e.dead) continue;
          const dx = e.x - b.x, dy = e.y - b.y;
          const d = Math.sqrt(dx*dx + dy*dy);
          if (d < nearDist) { nearDist = d; nearest = e; }
        }
        // Homing also tracks boss
        if (bossActive && currentBoss && !currentBoss.dead) {
          const dx = currentBoss.x - b.x, dy = currentBoss.y - b.y;
          const d = Math.sqrt(dx*dx + dy*dy);
          if (d < nearDist) { nearDist = d; nearest = currentBoss; }
        }
        if (nearest) {
          const dx = nearest.x - b.x, dy = nearest.y - b.y;
          const len = Math.sqrt(dx*dx + dy*dy);
          const tx = dx/len, ty = dy/len;
          const currLen = Math.sqrt(b.vx*b.vx + b.vy*b.vy);
          const turn = Math.min(3.5 * dt, 1);
          b.vx = b.vx/currLen * (1-turn) + tx * turn;
          b.vy = b.vy/currLen * (1-turn) + ty * turn;
          const newLen = Math.sqrt(b.vx*b.vx + b.vy*b.vy);
          if (newLen > 0) { b.vx = b.vx/newLen * currLen; b.vy = b.vy/newLen * currLen; }
        }
      }
      b.update(dt);
      // Kill if outside screen bounds
      if (b.x < -60 || b.x > gW + 60 || b.y < -60 || b.y > gH + 60) b.dead = true;
    }

    // Update gems
    for (const g of gems) g.update(dt, player.x, player.y, player.xpMagnetRadius);

    // Orbit collision
    if (player.orbitCount > 0) {
      const oc = Config.ORBIT;
      for (const angle of player.orbitAngles) {
        const ox = player.x + Math.cos(angle) * oc.radius;
        const oy = player.y + Math.sin(angle) * oc.radius;
        for (const e of enemies) {
          if (e.dead) continue;
          const dx = ox - e.x, dy = oy - e.y;
          if (Math.sqrt(dx*dx + dy*dy) < oc.orbRadius + e.radius) {
            const now = Date.now();
            const cd = player.orbitHitCooldowns.get(e.id) || 0;
            if (now - cd > oc.hitCooldown) {
              e.takeDamage(1);
              player.orbitHitCooldowns.set(e.id, now);
              if (e.dead) onEnemyDead(e);
            }
          }
        }
      }
    }

    // Bullet vs Enemy collision
    const _splitBullets = [];
    for (const b of bullets) {
      if (b.dead) continue;
      for (const e of enemies) {
        if (e.dead || b.hitEnemies.has(e.id)) continue;
        const dx = b.x - e.x, dy = b.y - e.y;
        if (Math.sqrt(dx*dx + dy*dy) < b.radius + e.radius) {
          // 🎯 爆擊判定
          let actualDmg = b.damage;
          if (!b.isSplit && (player.bossCritBuff || (player.critChance > 0 && Math.random() < player.critChance))) {
            actualDmg = b.damage * 3;
            addFloatText(e.x, e.y - 24, '💥 暴擊！');
          }
          e.takeDamage(actualDmg);
          b.hitEnemies.add(e.id);
          Audio.playBulletHit();
          // ❄️ 冰凍
          if (player.freezeDuration > 0 && !e.dead) {
            e.frozenTimer = player.freezeDuration;
          }
          // ⚡ 閃電鏈（固定 1 道；Lv1=1200ms CD、Lv2=800ms、Lv3=500ms）
          if (player.chainLevel > 0 && !e.dead && player.chainCdTimer <= 0) {
            const chainCds = [0, 1200, 800, 500];
            player.chainCdTimer = chainCds[Math.min(player.chainLevel, 3)];
            const chainDmg = Math.max(1, Math.floor(b.damage * 0.5));
            const chainRange = 220; // 跳電最大距離（像素）
            // 一般敵人候選（距離內，依等級決定道數）
            const chainTargets = enemies
              .filter(en => !en.dead && en.id !== e.id && Math.hypot(en.x-e.x, en.y-e.y) <= chainRange)
              .sort((a, b_) => Math.hypot(a.x-e.x,a.y-e.y) - Math.hypot(b_.x-e.x,b_.y-e.y))
              .slice(0, 1);
            // Boss 戰：大魔王加入跳電目標
            if (bossActive && currentBoss && !currentBoss.dead) {
              chainTargets.push(currentBoss);
            }
            if (chainTargets.length > 0) {
              chainTargets.forEach(ct => {
                ct.takeDamage(chainDmg);
                if (ct === currentBoss) {
                  updateBossHPBar();
                  if (ct.dead) { onBossDefeated(); return; }
                } else {
                  if (ct.dead) onEnemyDead(ct); else addHitEffect(ct.x, ct.y);
                }
              });
              // ⚡ 閃電視覺效果：從主角本體發射到每個跳躍目標
              const targets = chainTargets.map(ct => ({ x: ct.x, y: ct.y }));
              if (typeof FX3D !== 'undefined') {
                FX3D.lightning(player.x, player.y, targets);
              } else {
                lightningEffects.push({
                  fromX: player.x, fromY: player.y,
                  targets,
                  age: 0, maxAge: 380,
                });
              }
            }
          }
          // 🧬 分裂子彈（只在子彈消滅時且非分裂子彈）
          if (player.hasSplit && !b.piercing && !b.isSplit) {
            const angle = Math.atan2(b.vy, b.vx);
            [-1.0, 0, 1.0].forEach(offset => {
              const a = angle + offset;
              const sb = new Bullet(
                e.x, e.y,
                Math.cos(a) * player.bulletSpeed * 0.7,
                Math.sin(a) * player.bulletSpeed * 0.7,
                Math.max(1, Math.floor(b.damage * 0.6)), false, 0.6, false
              );
              sb.isSplit = true;
              sb.color = '#ff9f43'; // 分裂子彈用橘色區分
              _splitBullets.push(sb);
            });
          }
          if (!b.piercing) b.dead = true;
          if (e.dead) onEnemyDead(e);
          else addHitEffect(e.x, e.y); // non-lethal hit flash
        }
      }
    }
    bullets.push(..._splitBullets);
    // 子彈上限 150：超過時移除最舊的
    if (bullets.length > 150) bullets.splice(0, bullets.length - 150);

    // Bullet vs Boss collision
    if (bossActive && currentBoss && !currentBoss.dead) {
      for (const b of bullets) {
        if (b.dead || b.hitEnemies.has(currentBoss.id)) continue;
        const dx = b.x - currentBoss.x, dy = b.y - currentBoss.y;
        if (Math.sqrt(dx*dx + dy*dy) < b.radius + currentBoss.radius) {
          let actualDmg = b.damage;
          if (!b.isSplit && (player.bossCritBuff || (player.critChance > 0 && Math.random() < player.critChance))) {
            actualDmg = b.damage * 3;
            addFloatText(currentBoss.x, currentBoss.y - 30, '💥 暴擊！');
          }
          currentBoss.takeDamage(actualDmg);
          b.hitEnemies.add(currentBoss.id);
          Audio.playBossHit();
          // ❄️ 冰凍子彈對大魔王有效
          if (player.freezeDuration > 0 && !currentBoss.dead) {
            currentBoss.frozenTimer = player.freezeDuration;
          }
          if (!b.piercing) b.dead = true;
          if (currentBoss.dead) { onBossDefeated(); return; }
          else addHitEffect(currentBoss.x, currentBoss.y);
        }
      }
    }

    // Orbit vs Boss collision
    if (bossActive && currentBoss && !currentBoss.dead && player.orbitCount > 0) {
      const oc = Config.ORBIT;
      for (const angle of player.orbitAngles) {
        const ox = player.x + Math.cos(angle) * oc.radius;
        const oy = player.y + Math.sin(angle) * oc.radius;
        const dx = ox - currentBoss.x, dy = oy - currentBoss.y;
        if (Math.sqrt(dx*dx + dy*dy) < oc.orbRadius + currentBoss.radius) {
          const now = Date.now();
          const cd = player.orbitHitCooldowns.get(currentBoss.id) || 0;
          if (now - cd > oc.hitCooldown) {
            currentBoss.takeDamage(1);
            player.orbitHitCooldowns.set(currentBoss.id, now);
            if (currentBoss.dead) { onBossDefeated(); return; }
          }
        }
      }
    }

    // Enemy vs Player collision
    for (const e of enemies) {
      if (e.dead) continue;
      const dx = e.x - player.x, dy = e.y - player.y;
      if (Math.sqrt(dx*dx + dy*dy) < e.radius + player.radius) {
        if (player.takeDamage(e.damage)) {
          Audio.playPlayerHit();
          triggerShake(5, 0.18);
          updateHUD();
        }
      }
    }

    // Boss vs Player collision
    if (bossActive && currentBoss && !currentBoss.dead) {
      const dx = currentBoss.x - player.x, dy = currentBoss.y - player.y;
      if (Math.sqrt(dx*dx + dy*dy) < currentBoss.radius + player.radius) {
        if (player.takeDamage(currentBoss.damage)) {
          Audio.playPlayerHit();
          triggerShake(7, 0.22);
          updateHUD();
        }
      }
    }

    // Update & collect drop items (quiz-gated before XP so magnet is immediate)
    for (const it of items) {
      it.update(dt);
      if (!it.collected) {
        const dx = it.x - player.x, dy = it.y - player.y;
        if (Math.sqrt(dx*dx + dy*dy) < it.radius + player.radius) {
          it.collected = true;
          pendingItemType = it.type;
          // Pause the game loop and show quiz
          enemies = enemies.filter(e => !e.dead);
          bullets = bullets.filter(b => !b.dead);
          gems    = gems.filter(g => !g.collected);
          items   = items.filter(i => !i.collected);
          state = 'QUIZ';
          Audio.pauseAllBgm();
          cancelAnimationFrame(rafId);
          const capturedType = pendingItemType;
          Quiz.show(chosenLevel, playerLevel, () => {
            applyItem(capturedType);
            resumeGame();
          }, '✨ 道具考驗！');
          return;
        }
      }
    }
    items = items.filter(it => !it.collected);

    // Collect XP gems
    let xpGained = 0;
    for (const g of gems) { if (g.collected) xpGained += g.value; }
    if (xpGained > 0) {
      xp += Math.round(xpGained * (player.xpMultiplier || 1));
      while (xp >= xpToNext) {
        xp -= xpToNext;
        playerLevel++;
        xpToNext = Config.XP_TABLE[Math.min(playerLevel - 1, Config.XP_TABLE.length - 1)];
        // 升級：生怪速度加快 6%，boss 血量 +1
        spawnInterval = Math.max(Config.DIFFICULTY.minSpawnInterval, spawnInterval * 0.94);
        bossHpBonus++;
        pendingLevelUps++;
      }
      if (pendingLevelUps > 0) {
        // Clean up before pausing
        enemies = enemies.filter(e => !e.dead);
        bullets = bullets.filter(b => !b.dead);
        gems    = gems.filter(g => !g.collected);
        updateHUD();
        onLevelUp();
        return; // pause updates until quiz done
      }
    }

    // 對角線移動的烏賊：超出邊界後消失（不觸發 onEnemyDead，不給 XP）
    const pad = 120;
    for (const e of enemies) {
      if (e.diagonalAngle !== null && !e.dead) {
        if (e.x < -pad || e.x > gW + pad || e.y < -pad || e.y > gH + pad) {
          e.dead = true;
        }
      }
    }

    // Cleanup dead entities
    enemies = enemies.filter(e => !e.dead);
    bullets = bullets.filter(b => !b.dead);
    gems    = gems.filter(g => !g.collected);

    // Update visual effects
    for (const ef of deathEffects) ef.age += dt;
    deathEffects = deathEffects.filter(ef => ef.age < ef.maxAge);
    for (const ef of hitEffects) {
      ef.age += dt; ef.x += ef.vx * dt; ef.y += ef.vy * dt;
    }
    hitEffects = hitEffects.filter(ef => ef.age < ef.maxAge);
    // Float texts
    for (const ft of floatTexts) ft.age += dt;
    floatTexts = floatTexts.filter(ft => ft.age < ft.maxAge);
    // Lightning effects
    for (const le of lightningEffects) le.age += dt * 1000;
    lightningEffects = lightningEffects.filter(le => le.age < le.maxAge);

    // HP regen HUD update
    updateHUD();

    // Check game over
    if (player.isDead()) { endGame(); }
  }

  // ── Visual Effects ────────────────────────────
  function addDeathEffect(e) {
    deathEffects.push({
      x: e.x, y: e.y,
      emoji: e.emoji,
      spriteKey: e.spriteKey || null,
      direction: e.direction || 'down',
      baseSize: 21 * 2.2,
      rotDir: Math.random() < 0.5 ? -1 : 1,
      age: 0, maxAge: 0.45,
    });
    if (typeof FX3D !== 'undefined' && !isLowPerf()) {
      const fxCol = (e.type === 'crab' || e.type === 'lobster' || e.type === 'boss') ? '#c084fc' : '#38bdf8';
      FX3D.burst(e.x, e.y, fxCol, 10, 155, 0.42);
    }
    // Particle sparks
    for (let i = 0; i < 6; i++) {
      const angle = Math.random() * Math.PI * 2;
      const spd = 60 + Math.random() * 80;
      hitEffects.push({
        x: e.x, y: e.y,
        vx: Math.cos(angle) * spd, vy: Math.sin(angle) * spd,
        r: 3 + Math.random() * 3,
        color: '#FFE66D',
        age: 0, maxAge: 0.35, spark: true,
      });
    }
  }

  function addHitEffect(x, y) {
    hitEffects.push({
      x, y, vx: 0, vy: -30,
      r: 6, color: 'white',
      age: 0, maxAge: 0.15, spark: false,
    });
    if (typeof FX3D !== 'undefined' && !isLowPerf()) {
      FX3D.spark(x, y, '#fef08a', 4);
    }
  }

  // 把座標夾在安全範圍內，避免寶石/道具生成在畫面邊緣或頂部 HUD 遮蓋區域
  function safePos(x, y, margin = 48) {
    const W = gW, H = gH;
    return {
      x: Math.max(margin, Math.min(W - margin, x)),
      y: Math.max(margin + HUD_SAFE, Math.min(H - margin, y)),
    };
  }

  function onEnemyDead(e) {
    kills++;
    Audio.playEnemyDeath();
    addDeathEffect(e);
    trySpawnItem(e);
    // Vampire: chance to heal 1 HP on kill
    if (player.vampireChance > 0 && Math.random() < player.vampireChance) {
      player.hp = Math.min(player.maxHp, player.hp + 1);
      addFloatText(e.x, e.y - 20, '🧛 +1');
    }
    // 依怪物類型掉落對應顏色寶石：1綠 / 3紫 / 10鑽石（大魔王）
    let gemValue = 1;
    if (e.type === 'crab' || e.type === 'lobster' || e.type === 'boss') gemValue = 3;
    const gp = safePos(
      e.x + (Math.random() - 0.5) * 20,
      e.y + (Math.random() - 0.5) * 20
    );
    gems.push(new XPGem(gp.x, gp.y, gemValue));
    // Explosion upgrade
    if (player.hasExplosion) {
      const ec = Config.EXPLOSION;
      for (const en of enemies) {
        if (!en.dead && en !== e) {
          const dx = en.x - e.x, dy = en.y - e.y;
          if (Math.sqrt(dx*dx + dy*dy) < ec.radius) {
            en.takeDamage(ec.damage);
          }
        }
      }
      // 爆炸也能波及大魔王
      if (bossActive && currentBoss && !currentBoss.dead) {
        const dx = currentBoss.x - e.x, dy = currentBoss.y - e.y;
        if (Math.sqrt(dx*dx + dy*dy) < ec.radius) {
          currentBoss.takeDamage(ec.damage);
          updateBossHPBar();
          addHitEffect(currentBoss.x, currentBoss.y);
          if (currentBoss.dead) { onBossDefeated(); }
        }
      }
    }
  }

  // ── Drop Items ──────────────────────────────
  function trySpawnItem(e) {
    // 場上最多同時存在 3 個道具（magnet / bomb / heart 各最多 1 個）
    if (items.length >= 3) return;
    const chance = e.type === 'boss' ? Config.ITEMS.bossDropChance : Config.ITEMS.dropChance;
    if (Math.random() < chance) {
      // magnet:bomb:heart = 7:7:1，heart 約 6.7%
      const pool = ['magnet','bomb','magnet','bomb','magnet','bomb','magnet','bomb','magnet','bomb','magnet','bomb','magnet','bomb','heart'];
      const picked = pool[Math.floor(Math.random() * pool.length)];
      // 同種道具已存在則不重複生成
      if (items.some(it => it.type === picked)) return;
      const ip = safePos(e.x, e.y, 60);
      items.push(new Item(ip.x, ip.y, picked));
    }
  }

  function applyItem(type) {
    if (type === 'magnet') {
      let total = 0;
      for (const g of gems) { if (!g.collected) { g.collected = true; total += g.value; } }
      xp += total;
      // 計算跨越多少等級門檻，加入待處理佇列
      while (xp >= xpToNext) {
        xp -= xpToNext;
        playerLevel++;
        xpToNext = Config.XP_TABLE[Math.min(playerLevel - 1, Config.XP_TABLE.length - 1)];
        spawnInterval = Math.max(Config.DIFFICULTY.minSpawnInterval, spawnInterval * 0.94);
        bossHpBonus++;
        pendingLevelUps++;
      }
      addFloatText(player.x, player.y - 50, `🧲 全收！+${total} XP`);
      if (typeof FX3D !== 'undefined') {
        FX3D.ring(player.x, player.y, '#38bdf8', 180, 0.55);
        FX3D.burst(player.x, player.y, '#38bdf8', 20, 220, 0.55);
      }
    } else if (type === 'bomb') {
      let count = 0;
      // Snapshot alive enemies first to avoid modifying array mid-loop
      const alive = enemies.filter(e => !e.dead);
      for (const e of alive) { e.dead = true; count++; onEnemyDead(e); }
      addFloatText(player.x, player.y - 50, `💣 全滅！×${count}`);
      triggerShake(9, 0.35);
      if (typeof FX3D !== 'undefined') {
        FX3D.ring(player.x, player.y, '#ff5533', 320, 0.6);
        FX3D.burst(player.x, player.y, '#fbbf24', 32, 300, 0.65);
      }
    } else if (type === 'heart') {
      const heal = Config.ITEMS.healAmount;
      player.hp = Math.min(player.maxHp, player.hp + heal);
      addFloatText(player.x, player.y - 50, `💖 回復 +${heal} HP`);
      if (typeof FX3D !== 'undefined') {
        FX3D.ring(player.x, player.y, '#f472b6', 110, 0.45);
        FX3D.burst(player.x, player.y, '#f472b6', 16, 160, 0.5);
      }
    }
    updateHUD();
  }

  function addFloatText(x, y, text) {
    floatTexts.push({ x, y, text, age: 0, maxAge: 1.8 });
  }

  // ── Spawning ────────────────────────────────
  function spawnEnemy() {
    // 只選出目前等級已解鎖的怪物類型
    const types = Object.keys(Config.ENEMY_TYPES).filter(t => {
      const def = Config.ENEMY_TYPES[t];
      return !def.minLevel || playerLevel >= def.minLevel;
    });
    const weights = types.map(t => Config.ENEMY_TYPES[t].weight);
    const total = weights.reduce((a, b) => a + b, 0);
    let r = Math.random() * total;
    let type = types[0];
    for (let i = 0; i < types.length; i++) {
      r -= weights[i];
      if (r <= 0) { type = types[i]; break; }
    }

    // Spawn on screen edges
    const margin = 60;
    const W = gW, H = gH;
    let sx, sy;
    const side = Math.floor(Math.random() * 4);
    if (side === 0)      { sx = Math.random() * W;     sy = -margin; }
    else if (side === 1) { sx = W + margin;             sy = Math.random() * H; }
    else if (side === 2) { sx = Math.random() * W;     sy = H + margin; }
    else                 { sx = -margin;                sy = Math.random() * H; }

    // 烏賊：一次生成 3-8 隻，從生成邊直線飛向對邊（帶隨機扇出角）
    if (type === 'squid') {
      const count = 3 + Math.floor(Math.random() * 6); // 3~8
      // 基礎方向：垂直朝對邊（上→下、右→左、下→上、左→右）
      const baseDirs = [Math.PI / 2, Math.PI, 3 * Math.PI / 2, 0];
      const baseAngle = baseDirs[side];
      const spread = Math.PI / 3; // ±60° 扇出，確保都能到達對邊
      const squidHpBonus = playerLevel >= 15 ? Config.ENEMY_TYPES['squid'].hp : 0; // Lv.15+ 血量x2
      for (let i = 0; i < count; i++) {
        const e = new Enemy(
          enemyIdCounter++, 'squid',
          sx + (Math.random() - 0.5) * 60,
          sy + (Math.random() - 0.5) * 60,
          squidHpBonus
        );
        e.diagonalAngle = baseAngle + (Math.random() - 0.5) * spread;
        enemies.push(e);
      }
      return;
    }

    // 怪物 HP 縮放：Lv1~9 維持原始血量（對小孩友善）
    // Lv10 起每 5 級增加 1 倍基礎 HP：Lv10=×2, Lv15=×3, Lv20=×4 ...
    const baseHp = Config.ENEMY_TYPES[type].hp;
    const lvHpBonus = Math.max(0, Math.floor((playerLevel - 5) / 5)) * baseHp;
    enemies.push(new Enemy(enemyIdCounter++, type, sx, sy, lvHpBonus));
  }

  // ── Burst Skill ─────────────────────────────
  function fireBurst() {
    const n = 12;
    for (let i = 0; i < n; i++) {
      const angle = (i / n) * Math.PI * 2;
      const b = new Bullet(
        player.x, player.y,
        Math.cos(angle) * player.bulletSpeed,
        Math.sin(angle) * player.bulletSpeed,
        player.damage, player.piercing, player.bulletSizeScale, false
      );
      b.isFreeze   = player.freezeDuration > 0;
      b.isCritType = player.critChance > 0 || player.bossCritBuff;
      bullets.push(b);
    }
    addFloatText(player.x, player.y - 50, '🌟 星爆！');
    Audio.playShoot();
    if (typeof FX3D !== 'undefined' && !isLowPerf()) {
      FX3D.spark(player.x + Math.cos(baseAngle) * 20, player.y + Math.sin(baseAngle) * 20, '#7dd3fc', 3);
    }
  }

  // ── Boss Shooting ───────────────────────────
  function updateBossShooting(dt) {
    const boss = currentBoss;
    if (!boss || boss.dead || boss.frozenTimer > 0) return;
    const def = Config.BOSS_DEFS[boss.defIdx];
    boss.shootTimer -= dt;
    if (boss.shootTimer > 0) return;
    boss.shootTimer = def.shootCooldown;
    fireBossPattern(boss, def.shootPattern);
  }

  function fireBossPattern(boss, pattern) {
    const SPD = 130; // 子彈速度（兒童友善，不要太快）
    const dx = player.x - boss.x, dy = player.y - boss.y;
    const len = Math.sqrt(dx * dx + dy * dy);
    const angle = len > 0 ? Math.atan2(dy, dx) : 0;

    function mkBB(vx, vy, isHoming) {
      return { x: boss.x, y: boss.y, vx, vy, radius: 9, dead: false, isBossBullet: true, isHomingBoss: !!isHoming };
    }

    if (pattern === 'single') {
      bossBullets.push(mkBB(Math.cos(angle) * SPD, Math.sin(angle) * SPD, false));

    } else if (pattern === 'fan3') {
      [-0.38, 0, 0.38].forEach(off => {
        const a = angle + off;
        bossBullets.push(mkBB(Math.cos(a) * SPD, Math.sin(a) * SPD, false));
      });

    } else if (pattern === 'sideways') {
      // 朝玩家方向左右各偏 30 度角發射
      [angle + Math.PI / 6, angle - Math.PI / 6].forEach(a => {
        bossBullets.push(mkBB(Math.cos(a) * SPD, Math.sin(a) * SPD, false));
      });

    } else if (pattern === 'homing') {
      bossBullets.push(mkBB(Math.cos(angle) * SPD, Math.sin(angle) * SPD, true));

    } else if (pattern === 'ring8') {
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        bossBullets.push(mkBB(Math.cos(a) * SPD, Math.sin(a) * SPD, false));
      }

    } else if (pattern === 'double') {
      [-0.18, 0.18].forEach(off => {
        const a = angle + off;
        bossBullets.push(mkBB(Math.cos(a) * SPD * 1.35, Math.sin(a) * SPD * 1.35, false));
      });

    } else if (pattern === 'spiral5') {
      boss.spiralAngle += Math.PI * 0.4; // 每次旋轉 72°，形成螺旋
      for (let i = 0; i < 5; i++) {
        const a = boss.spiralAngle + (i / 5) * Math.PI * 2;
        bossBullets.push(mkBB(Math.cos(a) * SPD, Math.sin(a) * SPD, false));
      }
    }
  }

  // ── Shooting ────────────────────────────────
  function shoot() {
    // Find nearest enemy (including boss)
    let nearest = null, nearDist = Infinity;
    for (const e of enemies) {
      const dx = e.x - player.x, dy = e.y - player.y;
      const d = Math.sqrt(dx*dx + dy*dy);
      if (d < nearDist) { nearDist = d; nearest = e; }
    }
    // Also consider boss as target
    if (bossActive && currentBoss && !currentBoss.dead) {
      const dx = currentBoss.x - player.x, dy = currentBoss.y - player.y;
      const d = Math.sqrt(dx*dx + dy*dy);
      if (d < nearDist) { nearDist = d; nearest = currentBoss; }
    }
    if (!nearest) return;

    const dx = nearest.x - player.x, dy = nearest.y - player.y;
    const baseAngle = Math.atan2(dy, dx);
    const bspd = player.bulletSpeed;
    const n = player.multiShot;
    // 固定方向偏移：Lv1前、Lv2+後、Lv3+上、Lv4+下、Lv5+斜右上
    const angleOffsets = [0, Math.PI, -Math.PI/2, Math.PI/2, -Math.PI/4];

    for (let i = 0; i < n; i++) {
      const angle = baseAngle + angleOffsets[i];
      // 追蹤只套用在第一發（朝前），避免多重射擊全部鎖定同目標過強
      const isForward = (i === 0);
      const b = new Bullet(
        player.x, player.y,
        Math.cos(angle) * bspd, Math.sin(angle) * bspd,
        player.damage, player.piercing, player.bulletSizeScale,
        player.homing && isForward
      );
      b.isFreeze   = player.freezeDuration > 0;
      b.isCritType = player.critChance > 0 || player.bossCritBuff;
      bullets.push(b);
    }
    Audio.playShoot();
    if (typeof FX3D !== 'undefined' && !isLowPerf()) {
      FX3D.spark(player.x + Math.cos(baseAngle) * 20, player.y + Math.sin(baseAngle) * 20, '#7dd3fc', 3);
    }
  }

  // ── Level Up ────────────────────────────────
  function onLevelUp() {
    if (pendingLevelUps > 0) pendingLevelUps--;
    if (typeof FX3D !== 'undefined') FX3D.confettiShower();
    Audio.playLevelUp();
    if (typeof FX3D !== 'undefined') FX3D.levelUpBurst(player.x, player.y);
    state = 'QUIZ';
    Audio.pauseAllBgm();
    cancelAnimationFrame(rafId);
    Quiz.show(chosenLevel, playerLevel, () => {
      // Quiz answered correctly → show upgrades
      state = 'UPGRADING';
      const opts = Upgrades.pick3();
      if (opts.length === 0) {
        // All maxed — just resume
        resumeGame();
        return;
      }
      showEl('upgrade-overlay');
      Upgrades.showCards(opts, id => {
        Upgrades.apply(id, player);
        hideEl('upgrade-overlay');
        resumeGame();
      });
    });
  }

  function resumeGame() {
    // 達到最高等級 → 破關畫面
    if (playerLevel >= MAX_LEVEL) {
      showGameClear();
      return;
    }
    // 佇列中還有待處理的升級，繼續下一輪答題→技能選擇
    if (pendingLevelUps > 0) {
      onLevelUp();
      return;
    }
    // 檢查是否剛跨越進化門檻（5/10/16/23/31/40/50 級）
    const EVOLUTION_LEVELS = [5, 10, 16, 23, 31, 40, 50];
    const EVOLUTION_HP     = { 5:5, 10:8, 16:10, 23:15, 31:20, 40:25, 50:30 };
    for (const lv of EVOLUTION_LEVELS) {
      if (playerLevel >= lv && lastEvolutionShown < lv) {
        lastEvolutionShown = lv;
        const fromEmoji = getPlayerEmoji(lv - 1).emoji;
        const toEmoji   = getPlayerEmoji(lv).emoji;
        const toName    = getPlayerEmoji(lv).name;
        const hpGain    = EVOLUTION_HP[lv];
        // 進化血量提升（越高階補得越多）
        player.maxHp += hpGain;
        player.hp = Math.min(player.hp + hpGain, player.maxHp);
        // 進化：最大敵人數 +10（固定 800×600 畫布，不再依螢幕比例縮放）
        const _inc = 10;
        maxEnemies += _inc;
        setTimeout(() => addFloatText(player.x, player.y + 60, `⚠️ 敵軍增援！上限+${_inc}`), 1800);
        evolutionAnim = { age: 0, duration: 2800, fromEmoji, toEmoji, toName, hpGain,
          fromSpriteKey: getPlayerSpriteKey(lv - 1), toSpriteKey: getPlayerSpriteKey(lv) };
        if (typeof FX3D !== 'undefined') FX3D.confettiShower();
    Audio.playLevelUp();
        if (typeof FX3D !== 'undefined') {
          FX3D.levelUpBurst(player.x, player.y);
          FX3D.ring(player.x, player.y, '#ff6b6b', 240, 0.8);
        }
        // 進化期間：遊戲暫停，只跑動畫專用 loop
        state = 'EVOLVING';
        lastTimestamp = performance.now();
        rafId = requestAnimationFrame(evolveLoop);
        return;
      }
    }
    // 檢查是否要觸發大魔王（每5級一次）
    const bossDefIdx = getBossDefForLevel(playerLevel);
    if (bossDefIdx >= 0 && lastBossShown < playerLevel) {
      lastBossShown = playerLevel;
      triggerBossWarning(bossDefIdx);
      return;
    }

    state = 'PLAYING';
    Audio.resumeCurrentBgm();
    lastTimestamp = performance.now();
    rafId = requestAnimationFrame(loop);
    updateHUD();
  }

  /** 進化動畫專用 loop：只推進動畫 age，不執行遊戲邏輯 */
  function evolveLoop(timestamp) {
    if (state !== 'EVOLVING') return;
    const dt = Math.min((timestamp - lastTimestamp) / 1000, 0.05);
    lastTimestamp = timestamp;
    _bgDt = dt;

    evolutionAnim.age += dt * 1000;
    if (typeof FX3D !== 'undefined' && !isLowPerf()) {
      FX3D.evolutionSwirl(gW / 2, gH / 2, evolutionAnim.age / 1000);
    }
    render(); // 渲染靜止的遊戲畫面 + 進化特效

    if (evolutionAnim.age >= evolutionAnim.duration) {
      evolutionAnim = null;
      // 進化結束後，也需要檢查是否觸發大魔王
      const bossDefIdx = getBossDefForLevel(playerLevel);
      if (bossDefIdx >= 0 && lastBossShown < playerLevel) {
        lastBossShown = playerLevel;
        triggerBossWarning(bossDefIdx);
        updateHUD();
        return;
      }
      state = 'PLAYING';
      lastTimestamp = performance.now();
      rafId = requestAnimationFrame(loop);
      updateHUD();
      return;
    }
    rafId = requestAnimationFrame(evolveLoop);
  }

  // ── Boss System Functions ────────────────────

  /** 回傳 playerLevel 對應的 BOSS_DEFS 索引，無boss關卡回傳 -1 */
  function getBossDefForLevel(level) {
    if (level % 5 !== 0) return -1;
    if (level <= 35) return level / 5 - 1;
    // Lv40+ 每 5 級觸發海底大魔王，強度隨等級遞增
    let idx = Config.BOSS_DEFS.findIndex(d => d.level === level);
    if (idx === -1) {
      const tier = (level - 35) / 5; // Lv40=1, Lv45=2, Lv50=3...
      Config.BOSS_DEFS.push({
        level, emoji: '👾', name: '海底大魔王',
        hp: 390 + tier * 150,
        speed: Math.min(90, 62 + tier * 5),
        radius: 34, movement: 'direct',
        xpDrop: 200 + tier * 80,
        damage: 4 + tier,
        shootCooldown: 2.5, shootPattern: 'spiral5',
      });
      idx = Config.BOSS_DEFS.length - 1;
    }
    return idx;
  }

  /** 開始大魔王登場警告動畫（暫停遊戲邏輯） */
  function triggerBossWarning(defIdx) {
    const def = Config.BOSS_DEFS[defIdx];
    state = 'BOSS_WARNING';
    cancelAnimationFrame(rafId);
    // 清除場上所有普通怪物與子彈（獨佔舞台，避免殘留子彈在 Boss 出現時瞬間命中）
    enemies = []; gems = []; bullets = [];
    bossWarningAnim = { age: 0, duration: 2600, defIdx, emoji: def.emoji, name: def.name, spriteKey: def.spriteKey };
    lastTimestamp = performance.now();
    rafId = requestAnimationFrame(bossWarningLoop);
  }

  /** 大魔王警告動畫 loop */
  function bossWarningLoop(timestamp) {
    if (state !== 'BOSS_WARNING') return;
    ctx.setTransform(_dpr, 0, 0, _dpr, 0, 0);
    const dt = Math.min((timestamp - lastTimestamp) / 1000, 0.05);
    lastTimestamp = timestamp;
    _bgDt = dt;
    bossWarningAnim.age += dt * 1000;
    render();
    if (bossWarningAnim.age >= bossWarningAnim.duration) {
      const defIdx = bossWarningAnim.defIdx;
      bossWarningAnim = null;
      showBossQuiz(defIdx); // 警告結束 → 出題
      return;
    }
    rafId = requestAnimationFrame(bossWarningLoop);
  }

  /** 大魔王降臨時的單字考題（答對得 12 秒保證暴擊） */
  function showBossQuiz(defIdx) {
    cancelAnimationFrame(rafId); // 避免 loop 重複執行
    state = 'QUIZ';
    Audio.pauseAllBgm();
    Quiz.show(
      chosenLevel,
      null,
      (correct) => {
        if (correct) {
          player.bossCritBuff = true;
          addFloatText(player.x, player.y - 70, '⚡ 暴擊爆發！');
        } else {
          addFloatText(player.x, player.y - 50, '💔 錯失暴擊機會...');
        }
        spawnBoss(defIdx);
        state = 'PLAYING';
        lastTimestamp = performance.now();
        rafId = requestAnimationFrame(loop);
      },
      '⚔️ 大魔王降臨！答對得暴擊爆發！',
      'boss'
    );
  }

  /** 在畫面邊緣生成大魔王 */
  function spawnBoss(defIdx) {
    const W = gW, H = gH;
    const margin = 80;
    const side = Math.floor(Math.random() * 4);
    let sx, sy;
    if (side === 0)      { sx = Math.random() * W; sy = -margin; }
    else if (side === 1) { sx = W + margin;         sy = Math.random() * H; }
    else if (side === 2) { sx = Math.random() * W; sy = H + margin; }
    else                 { sx = -margin;             sy = Math.random() * H; }
    currentBoss = new Boss(enemyIdCounter++, defIdx, sx, sy);
    bossActive = true;
    Audio.playBossBgMusic();
    updateBossHPBar();
    addFloatText(W / 2, H / 2 - 60, `⚔️ ${currentBoss.name} 登場！`);
    if (typeof FX3D !== 'undefined') {
      FX3D.setBossMode(true);
      FX3D.ring(W / 2, H / 2, '#ff3b5c', 260, 0.7);
    }
    triggerShake(8, 0.32);
  }

  /** 大魔王被擊敗 */
  function onBossDefeated() {
    const def = Config.BOSS_DEFS[currentBoss.defIdx];
    // 吸血：擊殺大魔王也有機率回血
    if (player.vampireChance > 0 && Math.random() < player.vampireChance) {
      player.hp = Math.min(player.maxHp, player.hp + 1);
      addFloatText(currentBoss.x, currentBoss.y - 20, '🧛 +1');
    }
    // 清除大魔王子彈＆暴擊爆發 buff
    bossBullets = [];
    Audio.stopBossBgMusic();
    player.bossCritBuff = false;
    if (typeof FX3D !== 'undefined') {
      FX3D.setBossMode(false);
      FX3D.bossBurst(currentBoss ? currentBoss.x : gW / 2, currentBoss ? currentBoss.y : gH / 2);
    }
    triggerShake(9, 0.38);
    // 掉落隨機道具
    const itemTypes = ['magnet', 'bomb', 'heart'];
    items.push(new Item(gW / 2, gH / 2, itemTypes[Math.floor(Math.random() * 3)]));
    // 掉落金色 XP 寶石（依 BOSS_DEFS.xpDrop 分散掉落多顆，每顆 value=10）
    const bossGemCount = Math.round(def.xpDrop / 10);
    for (let _gi = 0; _gi < bossGemCount; _gi++) {
      const _ga = (_gi / bossGemCount) * Math.PI * 2;
      const _gr = 18 + Math.random() * 38;
      gems.push(new XPGem(
        gW / 2 + Math.cos(_ga) * _gr,
        gH / 2 + Math.sin(_ga) * _gr + 30,
        10
      ));
    }
    // 啟動慶祝動畫
    bossVictoryAnim = {
      age: 0, duration: 2400,
      emoji: def.emoji, name: def.name,
      confetti: Array.from({ length: 32 }, () => ({
        x: Math.random() * gW,
        y: -30 - Math.random() * 120,
        vx: (Math.random() - 0.5) * 130,
        vy: 70 + Math.random() * 90,
        emoji: ['🎉', '⭐', '✨', '🌟', '💫', '🎊', '🏆'][Math.floor(Math.random() * 7)],
        rot: Math.random() * Math.PI * 2,
      })),
    };
    if (typeof FX3D !== 'undefined') FX3D.confettiShower();
    Audio.playLevelUp();
    state = 'BOSS_VICTORY';
    cancelAnimationFrame(rafId);
    lastTimestamp = performance.now();
    rafId = requestAnimationFrame(bossVictoryLoop);
  }

  /** 大魔王勝利動畫 loop */
  function bossVictoryLoop(timestamp) {
    if (state !== 'BOSS_VICTORY') return;
    ctx.setTransform(_dpr, 0, 0, _dpr, 0, 0);
    const dt = Math.min((timestamp - lastTimestamp) / 1000, 0.05);
    lastTimestamp = timestamp;
    _bgDt = dt;
    bossVictoryAnim.age += dt * 1000;
    // 更新彩花位置
    for (const c of bossVictoryAnim.confetti) {
      c.x += c.vx * dt; c.y += c.vy * dt; c.rot += dt * 2.5;
    }
    render();
    if (bossVictoryAnim.age >= bossVictoryAnim.duration) {
      bossVictoryAnim = null;
      bossActive = false;
      currentBoss = null;
      bossBullets = [];
      updateBossHPBar();
      // 給予升一級的 XP 獎勵 → 直接升級並觸發答題＋技能選擇
      playerLevel++;
      xp = 0;
      xpToNext = Config.XP_TABLE[Math.min(playerLevel - 1, Config.XP_TABLE.length - 1)];
      updateHUD();
      state = 'PLAYING'; // 需要 PLAYING 狀態讓 onLevelUp() 正確切換
      onLevelUp();
      return;
    }
    rafId = requestAnimationFrame(bossVictoryLoop);
  }

  /** 更新大魔王血條 HTML */
  function updateBossHPBar() {
    const el = document.getElementById('boss-hpbar');
    if (!bossActive || !currentBoss) { el.classList.add('hidden'); return; }
    el.classList.remove('hidden');
    const hpPct = currentBoss.hp / currentBoss.maxHp;
    document.getElementById('boss-hpbar-name').textContent = currentBoss.name;
    document.getElementById('boss-hpbar-fill').style.width = `${hpPct * 100}%`;
    const faceEl = document.getElementById('boss-hpbar-face');
    if (faceEl && currentBoss.spriteKey) {
      const targetSrc = `assets/images/${currentBoss.spriteKey}_down.webp`;
      if (!faceEl.getAttribute('src') || !faceEl.getAttribute('src').endsWith(targetSrc)) {
        faceEl.src = targetSrc;
      }
    }
  }

  // ── Ocean Background ────────────────────────
  function drawBackground() {
    const W = gW, H = gH;
    const t = gameTime;
    const lp = isLowPerf();

    // ① 深海主漸層：上深下稍亮，有層次感
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0,    '#04101f');
    grad.addColorStop(0.28, '#08203d');
    grad.addColorStop(0.62, '#0c3260');
    grad.addColorStop(1,    '#092846');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // ② 左右兩側暗化（深度感）
    const sideL = ctx.createLinearGradient(0, 0, W * 0.22, 0);
    sideL.addColorStop(0, 'rgba(0,4,18,0.42)');
    sideL.addColorStop(1, 'rgba(0,4,18,0)');
    ctx.fillStyle = sideL; ctx.fillRect(0, 0, W * 0.22, H);
    const sideR = ctx.createLinearGradient(W, 0, W * 0.78, 0);
    sideR.addColorStop(0, 'rgba(0,4,18,0.42)');
    sideR.addColorStop(1, 'rgba(0,4,18,0)');
    ctx.fillStyle = sideR; ctx.fillRect(W * 0.78, 0, W * 0.22, H);

    // ③ 水面光線（從上方投射，緩慢搖晃）
    ctx.save();
    const rayCount = 7;
    for (let i = 0; i < rayCount; i++) {
      const cx = W * 0.06 + W * 0.88 * (i / (rayCount - 1)) + Math.sin(t * 0.22 + i * 0.9) * 22;
      const spread = 40 + Math.sin(t * 0.14 + i * 1.1) * 12;
      const alpha = 0.046 + Math.sin(t * 0.28 + i * 0.65) * 0.018;
      const rg = ctx.createLinearGradient(cx, 0, cx, H * 0.68);
      rg.addColorStop(0,   `rgba(130,215,255,${alpha * 1.7})`);
      rg.addColorStop(0.45, `rgba(100,190,255,${alpha})`);
      rg.addColorStop(1,   'rgba(80,160,255,0)');
      ctx.beginPath();
      ctx.moveTo(cx - spread * 0.5, 0);
      ctx.lineTo(cx + spread * 0.5, 0);
      ctx.lineTo(cx + spread * 1.7, H * 0.68);
      ctx.lineTo(cx - spread * 1.7, H * 0.68);
      ctx.closePath();
      ctx.fillStyle = rg;
      ctx.fill();
    }
    ctx.restore();

    // ④ 水面折射光暈（頂部淡藍薄霧）
    const topGlow = ctx.createLinearGradient(0, 0, 0, 70);
    topGlow.addColorStop(0, 'rgba(90,195,255,0.13)');
    topGlow.addColorStop(1, 'rgba(90,195,255,0)');
    ctx.fillStyle = topGlow;
    ctx.fillRect(0, 0, W, 70);

    // ④-b 遠景海底山脊與沙地輪廓（增加景深層次）
    ctx.save();
    ctx.fillStyle = 'rgba(4, 18, 42, 0.55)';
    ctx.beginPath();
    ctx.moveTo(0, H);
    ctx.lineTo(0, H - 78);
    ctx.quadraticCurveTo(W * 0.18, H - 118, W * 0.36, H - 74);
    ctx.quadraticCurveTo(W * 0.54, H - 36, W * 0.72, H - 92);
    ctx.quadraticCurveTo(W * 0.88, H - 122, W, H - 68);
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    const sandGrad = ctx.createLinearGradient(0, H - 46, 0, H);
    sandGrad.addColorStop(0, 'rgba(18, 62, 92, 0.45)');
    sandGrad.addColorStop(1, 'rgba(8, 30, 56, 0.92)');
    ctx.fillStyle = sandGrad;
    ctx.beginPath();
    ctx.moveTo(0, H);
    ctx.lineTo(0, H - 28);
    ctx.quadraticCurveTo(W * 0.25, H - 46, W * 0.52, H - 26);
    ctx.quadraticCurveTo(W * 0.78, H - 8, W, H - 34);
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // ⑤ 浮游粒子（低效能模式跳過）
    if (!lp) {
      ctx.save();
      for (const p of particles) {
        p.x += p.vx * _bgDt;
        p.y += p.vy * _bgDt;
        if (p.y < -8)  { p.y = H + 8; p.x = Math.random() * W; }
        if (p.x < -8)  p.x = W + 8;
        if (p.x > W + 8) p.x = -8;
        const pulse = p.alpha + Math.sin(t * 1.8 + p.phase) * 0.07;
        ctx.beginPath();
        ctx.arc(p.x + Math.sin(t * 0.45 + p.phase) * 3.5, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(150,225,255,${Math.max(0, pulse)})`;
        ctx.fill();
      }
      ctx.restore();
    }

    const drawCoralItem = (c) => {
      const cImg = c.spriteKey ? Sprites.get(c.spriteKey) : null;
      if (cImg) {
        const cSz = c.dispSize || 64;
        ctx.save();
        ctx.globalAlpha = c.alpha || 0.92;
        ctx.translate(c.x, c.y);
        if (c.flipX) ctx.scale(-1, 1);
        ctx.drawImage(cImg, -cSz / 2, -cSz * 0.85, cSz, cSz);
        ctx.restore();
      } else if (c.sprite) {
        const sp = c.sprite;
        ctx.drawImage(sp.canvas, c.x - sp.cx, c.y - sp.baseY, sp.w, sp.h);
      }
    };

    // ⑥-a 遠景海床珊瑚層（較暗較小，營造空間深度）
    for (const c of corals) { if (c.back) drawCoralItem(c); }

    // ⑥-b 海草（優先使用手繪風 WebP 精靈圖並附帶柔和擺動）
    const swImg = Sprites.get('decor_seaweed');
    for (const sw of seaweeds) {
      if (swImg) {
        const swSz = Math.max(48, sw.height * 0.98);
        const swayAng = Math.sin(t * 1.3 + sw.phase) * 0.08;
        ctx.save();
        ctx.globalAlpha = sw.alpha || 0.85;
        ctx.translate(sw.x, sw.y);
        if (sw.flipX) ctx.scale(-1, 1);
        ctx.rotate(swayAng);
        ctx.drawImage(swImg, -swSz / 2, -swSz * 0.92, swSz, swSz);
        ctx.restore();
      } else {
        for (let b = 0; b < sw.blades; b++) {
          const bx = sw.x + (b - (sw.blades - 1) / 2) * (sw.width * 0.9);
          const bh = sw.height * (b === 0 ? 1 : 0.72);
          const bw = sw.width * (b === 0 ? 1 : 0.78);
          const sway1 = Math.sin(t * 1.2 + sw.phase + b * 0.8) * 10;
          const sway2 = Math.sin(t * 1.2 + sw.phase + b * 0.8 + 1.1) * 18;
          const tipX = bx + sway2;
          const tipY = sw.y - bh;

          const swGrad = ctx.createLinearGradient(bx, sw.y, tipX, tipY);
          swGrad.addColorStop(0, sw.palette.base);
          swGrad.addColorStop(1, sw.palette.tip);

          ctx.save();
          ctx.fillStyle = swGrad;
          ctx.beginPath();
          ctx.moveTo(bx - bw * 0.5, sw.y);
          ctx.quadraticCurveTo(bx - bw * 0.35 + sway1, sw.y - bh * 0.5, tipX, tipY);
          ctx.quadraticCurveTo(bx + bw * 0.35 + sway1, sw.y - bh * 0.5, bx + bw * 0.5, sw.y);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
      }
    }

    // ⑦ 前景海底珊瑚、海葵、貝殼、海星與小寶箱
    for (const c of corals) { if (!c.back) drawCoralItem(c); }

    // ⑧ 海底柔光砂地薄層（融合深海色調）
    const sand = ctx.createLinearGradient(0, H - 24, 0, H);
    sand.addColorStop(0, 'rgba(14, 52, 84, 0)');
    sand.addColorStop(0.55, 'rgba(18, 62, 92, 0.38)');
    sand.addColorStop(1, 'rgba(8, 28, 52, 0.78)');
    ctx.fillStyle = sand;
    ctx.fillRect(0, H - 24, W, 24);

    // ⑨ 氣泡上升（Three.js 啟用時改由 WebGL 折射氣泡圖層繪製）
    if (typeof FX3D === 'undefined') {
      for (const b of bubbles) {
        b.y -= b.speed * _bgDt;
        if (b.y < -10) { b.y = H + 10; b.x = Math.random() * W; }
        const bx = b.x + Math.sin(t * 0.72 + b.phase) * 5.5;
        ctx.beginPath();
        ctx.arc(bx, b.y, b.r, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(185,232,255,${b.alpha})`;
        ctx.lineWidth = 1;
        ctx.stroke();
        if (!lp && b.r > 3) {
          ctx.beginPath();
          ctx.arc(bx - b.r * 0.3, b.y - b.r * 0.3, b.r * 0.3, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255,255,255,${b.alpha * 0.55})`;
          ctx.fill();
        }
      }
    }
  }

  // ── 效能模式：物件總量多時跳過耗效能的特效 ──────
  function isLowPerf() {
    return autoLowPerf || (enemies.length + bullets.length + bossBullets.length + gems.length > 150);
  }

  // ── Rendering ───────────────────────────────
  function render() {
    const W = gW, H = gH;
    ctx.clearRect(0, 0, W, H);
    ctx.save();
    if (shakeTime > 0 && shakeDuration > 0) {
      const mag = shakeIntensity * (shakeTime / shakeDuration);
      ctx.translate((Math.random() - 0.5) * 2 * mag, (Math.random() - 0.5) * 2 * mag);
    }
    drawBackground();

    // Draw slow aura (Three.js 冰霜波紋 Shader 或 2D 備援)
    if (typeof FX3D !== 'undefined') {
      FX3D.setSlowAura(player.x, player.y, player.slowRadius);
    } else if (player.slowRadius > 0) {
      drawSlowAura();
    }

    // Draw XP gems
    for (const g of gems) drawGem(g);

    // Draw bullets (with trail)
    for (const b of bullets) drawBullet(b);

    // Draw boss bullets (red)
    for (const bb of bossBullets) drawBossBullet(bb);

    // Draw enemies
    for (const e of enemies) drawEnemy(e);

    // Draw boss (bigger, separate from normal enemies)
    if (bossActive && currentBoss && !currentBoss.dead) drawBoss(currentBoss);

    // ⚡ Draw lightning chain effects (2D fallback when FX3D unavailable)
    if (typeof FX3D === 'undefined') {
      for (const le of lightningEffects) drawLightningEffect(le);
    }

    // Draw orbit orbs (Three.js 發光能量球或 2D 備援)
    if (typeof FX3D !== 'undefined') {
      if (player.orbitCount > 0) {
        const oc = Config.ORBIT;
        const orbPts = player.orbitAngles.map(a => ({
          x: player.x + Math.cos(a) * oc.radius,
          y: player.y + Math.sin(a) * oc.radius,
        }));
        FX3D.setOrbitOrbs(orbPts, oc.orbRadius);
      } else {
        FX3D.setOrbitOrbs(null);
      }
    } else if (player.orbitCount > 0) {
      drawOrbit();
    }

    // Draw player
    if (!player.isFlickering()) drawPlayer();

    // Draw drop items
    for (const it of items) drawItem(it);

    // Draw death & hit effects (on top)
    for (const ef of deathEffects) drawDeathEffect(ef);
    for (const ef of hitEffects) drawHitEffect(ef);

    // Draw float texts (topmost)
    drawFloatTexts();

    // ⚡ 暴擊爆發視覺提示（Three.js 能量邊框 Shader 或 2D 備援）
    if (typeof FX3D !== 'undefined') {
      FX3D.setCritBuff(!!player.bossCritBuff);
    } else if (player.bossCritBuff) {
      drawCritBuffIndicator();
    }

    // Draw boss warning animation (最上層之一)
    if (bossWarningAnim) drawBossWarning();

    // Draw boss victory animation (最上層之一)
    if (bossVictoryAnim) drawBossVictory();

    // Draw evolution animation (最上層)
    if (evolutionAnim) drawEvolution();

    // 同步更新 boss HP 血條 HTML
    if (bossActive) updateBossHPBar();

    // 更新並繪製 Three.js WebGL 特效圖層
    if (typeof FX3D !== 'undefined') {
      FX3D.update(_bgDt || 0.016, isLowPerf());
    }

    // FPS 計數器（按 ` 鍵切換）
    if (showFps) {
      ctx.save();
      ctx.font = 'bold 13px monospace';
      ctx.fillStyle = fpsDisplay >= 50 ? '#00ff88' : fpsDisplay >= 30 ? '#ffff00' : '#ff4444';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'bottom';
      ctx.fillText(`FPS: ${fpsDisplay}  子彈:${bullets.length}  怪:${enemies.length}  寶石:${gems.length}`, 8, H - 4);
      ctx.restore();
    }
    ctx.restore();
  }

  function drawEvolution() {
    const W = gW, H = gH;
    const { age, duration, fromEmoji, toEmoji, toName, hpGain, fromSpriteKey, toSpriteKey } = evolutionAnim;
    const t = age / duration; // 0→1
    const cx = W / 2, cy = H / 2;
    ctx.save();

    // 半透明深色遮罩讓動畫更突出
    ctx.fillStyle = `rgba(0,10,40,${0.55 + Math.sin(t * Math.PI) * 0.25})`;
    ctx.fillRect(0, 0, W, H);

    // 白色閃光
    const flashPeak = Math.sin(t * Math.PI);
    ctx.fillStyle = `rgba(255,255,255,${flashPeak * 0.6})`;
    ctx.fillRect(0, 0, W, H);

    if (t < 0.42) {
      // Phase 1：舊角色旋轉放大然後消失
      const p = t / 0.42;
      const scale = 1 + p * 3;
      const rot   = p * Math.PI * 3;
      ctx.save();
      ctx.globalAlpha = 1 - p;
      ctx.translate(cx, cy);
      ctx.rotate(rot);
      const fromSize = Math.round(140 * scale);
      const fromImg = Sprites.get(fromSpriteKey);
      if (fromImg) {
        ctx.drawImage(fromImg, -fromSize / 2, -fromSize / 2, fromSize, fromSize);
      } else {
        ctx.font = `${fromSize}px serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(fromEmoji, 0, 0);
      }
      ctx.restore();
    } else if (t > 0.56) {
      // Phase 3：新角色由大縮到正常大小
      const p = (t - 0.56) / 0.44;
      const scale = 4 - p * 3; // 4 → 1
      ctx.save();
      ctx.globalAlpha = Math.min(1, p * 2);
      ctx.translate(cx, cy);
      const toSize = Math.round(140 * scale);
      const toImg = Sprites.get(toSpriteKey);
      if (toImg) {
        ctx.drawImage(toImg, -toSize / 2, -toSize / 2, toSize, toSize);
      } else {
        ctx.font = `${toSize}px serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(toEmoji, 0, 0);
      }
      ctx.restore();

      // 進化文字
      if (p > 0.3) {
        const ta = Math.min(1, (p - 0.3) / 0.5);
        const fadeOut = Math.max(0, (t - 0.9) / 0.1);
        ctx.save();
        ctx.globalAlpha = ta * (1 - fadeOut);
        ctx.font = 'bold 46px sans-serif';
        ctx.fillStyle = '#FFD700';
        ctx.shadowColor = '#FF8C00';
        ctx.shadowBlur = 24;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`✨ 進化！`, cx, cy - 175);
        ctx.font = 'bold 42px sans-serif';
        ctx.fillStyle = '#ffe0a0';
        ctx.shadowColor = '#ffaa00';
        ctx.fillText(`${toEmoji} ${toName}`, cx, cy - 120);
        ctx.font = 'bold 30px sans-serif';
        ctx.fillStyle = 'white';
        ctx.shadowColor = '#aad4ff';
        ctx.fillText(`${fromEmoji} → ${toEmoji}`, cx, cy - 72);
        ctx.font = 'bold 26px sans-serif';
        ctx.fillStyle = '#ff6b8a';
        ctx.shadowColor = '#ff0044';
        ctx.fillText(`❤️ +${hpGain}`, cx, cy - 30);
        ctx.restore();
      }
    }

    // 旋轉閃亮粒子（無 Three.js 時使用 2D 備援）
    if (typeof FX3D === 'undefined') {
      const sparkAlpha = Math.sin(t * Math.PI) * 0.95;
      const sparkEmojis = ['✨','⭐','💫','🌟'];
      for (let ring = 0; ring < 2; ring++) {
        const count = 10;
        const baseDist = ring === 0 ? 160 : 240;
        const sz = ring === 0 ? 28 : 22;
        ctx.globalAlpha = sparkAlpha * (ring === 0 ? 1 : 0.65);
        ctx.font = `${sz}px serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        for (let i = 0; i < count; i++) {
          const dir = ring === 0 ? 1 : -1;
          const angle = (i / count) * Math.PI * 2 + dir * t * Math.PI * 6 + ring * 0.3;
          const dist  = baseDist + Math.sin(t * Math.PI * 4 + i * 1.3) * 30;
          const sx = cx + Math.cos(angle) * dist;
          const sy = cy + Math.sin(angle) * dist;
          ctx.fillText(sparkEmojis[(i + ring * 2) % sparkEmojis.length], sx, sy);
        }
      }
    }
    ctx.restore();
  }

  function drawSlowAura() {
    const r = player.slowRadius;
    const pulse = 0.18 + Math.sin(Date.now() / 600) * 0.08;
    ctx.save();
    // Soft radial fill
    const grad = ctx.createRadialGradient(player.x, player.y, r * 0.55, player.x, player.y, r);
    grad.addColorStop(0, 'rgba(100,200,255,0)');
    grad.addColorStop(1, `rgba(80,180,255,${pulse})`);
    ctx.beginPath();
    ctx.arc(player.x, player.y, r, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();
    // Dashed border
    ctx.beginPath();
    ctx.arc(player.x, player.y, r, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(160,230,255,${pulse * 2 + 0.1})`;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([8, 5]);
    ctx.stroke();
    ctx.setLineDash([]);
    // Label
    ctx.font = 'bold 11px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = `rgba(160,230,255,${pulse * 3})`;
    ctx.fillText('❄ 寒流氣場', player.x, player.y - r - 10);
    ctx.restore();
  }

  function getPlayerEmoji(lv) {
    if (lv >= 50) return { emoji: '🐲', name: '海神龍', sizeScale: 1.0 };
    if (lv >= 40) return { emoji: '🦕', name: '蒼龍',   sizeScale: 1.0 };
    if (lv >= 31) return { emoji: '🐋', name: '藍鯨',   sizeScale: 1.0 };
    if (lv >= 23) return { emoji: '🦈', name: '鯊魚',   sizeScale: 1.0 };
    if (lv >= 16) return { emoji: '🦭', name: '海豹',   sizeScale: 1.0 };
    if (lv >= 10) return { emoji: '🐬', name: '海豚',   sizeScale: 1.0 };
    if (lv >= 5)  return { emoji: '🐠', name: '熱帶魚', sizeScale: 1.0 };
    return               { emoji: '🐟', name: '小魚',   sizeScale: 1.0 };
  }

  function getPlayerSpriteKey(lv) {
    if (lv >= 50) return 'player_dragon';
    if (lv >= 40) return 'player_pliosaur';
    if (lv >= 31) return 'player_whale';
    if (lv >= 23) return 'player_shark';
    if (lv >= 16) return 'player_seal';
    if (lv >= 10) return 'player_dolphin';
    if (lv >= 5)  return 'player_tropical';
    return 'player_fish';
  }

  // 依進化等級回傳子彈顏色（主色 + 軌跡色 prefix）
  function getEvoColors() {
    if (playerLevel >= 50) return { main:'#ff2244', trail:'rgba(255,30,60,',  stroke:'rgba(255,80,100,0.9)'  }; // 🐲 海神龍
    if (playerLevel >= 40) return { main:'#ff8800', trail:'rgba(255,120,0,',  stroke:'rgba(255,160,50,0.9)'  }; // 🦕 蒼龍
    if (playerLevel >= 31) return { main:'#cc44ff', trail:'rgba(200,60,255,', stroke:'rgba(200,100,255,0.9)' }; // 🐋 藍鯨
    if (playerLevel >= 23) return { main:'#44aaff', trail:'rgba(60,160,255,', stroke:'rgba(100,200,255,0.9)' }; // 🦈 鯊魚
    if (playerLevel >= 16) return { main:'#00ff99', trail:'rgba(0,255,140,',  stroke:'rgba(80,255,180,0.9)'  }; // 🦭 海豹
    if (playerLevel >= 10) return { main:'#00e5ff', trail:'rgba(0,220,255,',  stroke:'rgba(80,240,255,0.9)'  }; // 🐬 海豚
    if (playerLevel >= 5)  return { main:'#ffaa00', trail:'rgba(255,170,0,',  stroke:'rgba(255,200,50,0.9)'  }; // 🐠 熱帶魚
    return                        { main:'#FFE66D', trail:'rgba(255,230,80,', stroke:'rgba(255,200,0,0.8)'   }; // 🐟 小魚
  }

  // 依進化等級回傳光暈顏色（RGB 字串）
  function getEvoAuraRgb() {
    if (playerLevel >= 50) return '255,30,60';
    if (playerLevel >= 40) return '255,120,0';
    if (playerLevel >= 31) return '180,60,255';
    if (playerLevel >= 23) return '60,140,255';
    if (playerLevel >= 16) return '0,220,130';
    if (playerLevel >= 10) return '0,210,255';
    if (playerLevel >= 5)  return '255,150,30';
    return null; // 初始無光暈
  }

  function drawPlayer() {
    const x = player.x, y = player.y, r = player.radius;
    const { emoji, sizeScale } = getPlayerEmoji(playerLevel);
    const size = r * 3.6 * sizeScale;

    // 底部柔和陰影，強化立體層次
    ctx.save();
    ctx.fillStyle = 'rgba(0, 6, 20, 0.36)';
    ctx.beginPath();
    ctx.ellipse(x, y + r * sizeScale * 0.95, r * sizeScale * 0.85, r * sizeScale * 0.28, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 進化光暈（Lv5 以上；低效能模式下跳過）
    const auraRgb = getEvoAuraRgb();
    if (auraRgb && !isLowPerf()) {
      const auraR = r * sizeScale * 1.8 + Math.sin(Date.now() / 420) * 5;
      const grad = ctx.createRadialGradient(x, y, 0, x, y, auraR);
      grad.addColorStop(0,   `rgba(${auraRgb},0.25)`);
      grad.addColorStop(0.6, `rgba(${auraRgb},0.12)`);
      grad.addColorStop(1,   `rgba(${auraRgb},0)`);
      ctx.save();
      ctx.beginPath();
      ctx.arc(x, y, auraR, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.restore();
    }

    ctx.save();
    const swimBob = Math.sin(gameTime * 5.2) * 2.2;
    const swimTilt = Math.sin(gameTime * 4.5) * 0.045;
    ctx.translate(x, y + swimBob);
    ctx.rotate(swimTilt);

    const spriteKey = getPlayerSpriteKey(playerLevel);
    const dir = player.direction || 'down';
    const { img: pImg, flipX: pFlip } = Sprites.getDir(spriteKey, dir);
    if (pImg) {
      if (pFlip) ctx.scale(-1, 1);
      ctx.drawImage(pImg, -size / 2, -size / 2, size, size);
    } else {
      ctx.scale(-player.facing, 1);
      ctx.font = `${size}px serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(emoji, 0, 0);
    }
    ctx.restore();
  }

  function getEnemySprite(spriteKey, dir) {
    if (!spriteKey) return { img: null, flipX: false };
    const eDir = dir || 'down';
    if (spriteKey === 'enemy_bat') {
      if (eDir === 'right') {
        const { img } = Sprites.getDir(spriteKey, 'left');
        return { img, flipX: false };
      }
      if (eDir === 'left') {
        const { img } = Sprites.getDir(spriteKey, 'left');
        return { img, flipX: true };
      }
    }
    return Sprites.getDir(spriteKey, eDir);
  }

  function drawDeathEffect(ef) {
    const t = ef.age / ef.maxAge; // 0 → 1
    const alpha = Math.max(0, 1 - t * 1.25);
    if (alpha <= 0) return;

    const { img, flipX } = getEnemySprite(ef.spriteKey, ef.direction);
    const scale = 1 + Math.sin(t * Math.PI) * 0.25 - t * 0.2;
    const sz = ef.baseSize * scale;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(ef.x, ef.y - t * 38);
    ctx.rotate((ef.rotDir || 1) * t * 0.55);
    if (img) {
      if (flipX) ctx.scale(-1, 1);
      ctx.drawImage(img, -sz / 2, -sz / 2, sz, sz);
    } else {
      ctx.font = `${sz}px serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(ef.emoji, 0, 0);
    }
    ctx.restore();
  }

  function drawHitEffect(ef) {
    const t = ef.age / ef.maxAge;
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - t);
    ctx.beginPath();
    ctx.arc(ef.x, ef.y, ef.r * (1 + t * 1.5), 0, Math.PI * 2);
    ctx.fillStyle = ef.color;
    ctx.fill();
    ctx.restore();
  }

  function drawEnemy(e) {
    const r = e.radius;
    // Check if this enemy is inside the slow aura
    const isSlowed = player.slowRadius > 0 && (() => {
      const dx = e.x - player.x, dy = e.y - player.y;
      return Math.sqrt(dx*dx + dy*dy) < player.slowRadius;
    })();
    // 🧊 冰凍敵人：藍白厚冰覆蓋
    const isFrozen = e.frozenTimer > 0;
    if (isFrozen) {
      ctx.save();
      ctx.globalAlpha = 0.55;
      ctx.fillStyle = '#a8edff';
      ctx.beginPath(); ctx.arc(e.x, e.y, r * 1.3, 0, Math.PI*2); ctx.fill();
      ctx.restore();
    }
    // Ice tint for slowed enemies
    if (isSlowed && !isFrozen) {
      ctx.save();
      ctx.globalAlpha = 0.32;
      ctx.fillStyle = '#74b9ff';
      ctx.beginPath(); ctx.arc(e.x, e.y, r * 1.2, 0, Math.PI*2); ctx.fill();
      ctx.restore();
    }
    // Flash white on hit
    if (e.flashTimer > 0) {
      ctx.save();
      ctx.globalAlpha = 0.7;
      ctx.fillStyle = 'white';
      ctx.beginPath(); ctx.arc(e.x, e.y, r * 1.1, 0, Math.PI*2); ctx.fill();
      ctx.restore();
    }
    // Slight wobble
    const wobbleX = Math.sin(e.wobble) * 2;
    // 統一怪物顯示大小（以河豚 radius=21 為基準）
    const ENEMY_DISPLAY_SIZE = 21 * 2.2;
    const eSize = ENEMY_DISPLAY_SIZE;
    // 取圖：共用 getEnemySprite()（含 enemy_bat 方向特殊處理）
    const { img: eImg, flipX: eFlip } = getEnemySprite(e.spriteKey, e.direction);
    // 烏賊（對角線移動）：墨黑色渲染
    if (e.diagonalAngle !== null) {
      const sz = eSize;
      ctx.save();
      ctx.filter = 'brightness(0.55) saturate(0.2)';
      if (eImg) {
        ctx.save();
        ctx.translate(e.x + wobbleX, e.y);
        if (eFlip) ctx.scale(-1, 1);
        ctx.drawImage(eImg, -sz / 2, -sz / 2, sz, sz);
        ctx.restore();
      } else {
        ctx.font = `${sz}px serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(e.emoji, e.x + wobbleX, e.y);
      }
      ctx.restore();
    } else if (eImg) {
      ctx.save();
      ctx.translate(e.x + wobbleX, e.y);
      if (eFlip) ctx.scale(-1, 1);
      ctx.drawImage(eImg, -eSize / 2, -eSize / 2, eSize, eSize);
      ctx.restore();
    } else {
      ctx.font = `${eSize}px serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(e.emoji, e.x + wobbleX, e.y);
    }
    // ❄️ 緩速冰晶向量圖示
    if (isSlowed && !isFrozen) {
      const fx = e.x + wobbleX, fy = e.y - r * 0.95, fs = r * 0.42;
      ctx.save();
      ctx.strokeStyle = '#bae6fd';
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      for (let k = 0; k < 3; k++) {
        const a = (k * Math.PI) / 3;
        ctx.beginPath();
        ctx.moveTo(fx - Math.cos(a) * fs, fy - Math.sin(a) * fs);
        ctx.lineTo(fx + Math.cos(a) * fs, fy + Math.sin(a) * fs);
        ctx.stroke();
      }
      ctx.restore();
    }
    // 🧊 冰凍六角冰塊向量圖示
    if (isFrozen) {
      const ix = e.x, iy = e.y - r * 1.05, isz = r * 0.48;
      ctx.save();
      ctx.fillStyle = 'rgba(186, 230, 253, 0.9)';
      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = (k * Math.PI) / 3 - Math.PI / 6;
        const px = ix + Math.cos(a) * isz, py = iy + Math.sin(a) * isz;
        if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    // HP bar for enemies with >1 max HP
    if (e.maxHp > 1) {
      const bw = r * 2.2, bh = 5;
      const bx = e.x - bw/2, by = e.y - r - 10;
      ctx.fillStyle = '#333';
      ctx.fillRect(bx, by, bw, bh);
      ctx.fillStyle = '#e74c3c';
      ctx.fillRect(bx, by, bw * (e.hp / e.maxHp), bh);
    }
  }

  // ── 大魔王繪製 ──────────────────────────────
  function drawBoss(boss) {
    const r = boss.radius;
    const now = Date.now();

    // 紅色光暈（脈動；低效能模式下跳過）
    if (!isLowPerf()) {
      const auraR = r * 2.1 + Math.sin(now / 380) * 7;
      const grad = ctx.createRadialGradient(boss.x, boss.y, 0, boss.x, boss.y, auraR);
      grad.addColorStop(0, 'rgba(220,30,30,0.28)');
      grad.addColorStop(0.55, 'rgba(220,30,30,0.10)');
      grad.addColorStop(1, 'rgba(220,30,30,0)');
      ctx.save();
      ctx.beginPath(); ctx.arc(boss.x, boss.y, auraR, 0, Math.PI * 2);
      ctx.fillStyle = grad; ctx.fill();
      ctx.restore();
    }

    // 冰凍效果
    if (boss.frozenTimer > 0) {
      ctx.save(); ctx.globalAlpha = 0.5; ctx.fillStyle = '#a8edff';
      ctx.beginPath(); ctx.arc(boss.x, boss.y, r * 1.15, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    // 受擊閃白
    if (boss.flashTimer > 0) {
      ctx.save(); ctx.globalAlpha = 0.85; ctx.fillStyle = 'white';
      ctx.beginPath(); ctx.arc(boss.x, boss.y, r * 1.12, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // Boss 圖片（1.8× 大小）
    const wobbleX = Math.sin(boss.wobble) * 3.5;
    const bossSize = Math.round(r * 2.2 * 1.8);
    const bossDir = boss.direction || 'down';
    const { img: bossImg, flipX: bossFlip } = boss.spriteKey ? Sprites.getDir(boss.spriteKey, bossDir) : { img: null, flipX: false };
    if (bossImg) {
      ctx.save();
      ctx.translate(boss.x + wobbleX, boss.y);
      if (bossFlip) ctx.scale(-1, 1);
      ctx.drawImage(bossImg, -bossSize / 2, -bossSize / 2, bossSize, bossSize);
      ctx.restore();
    } else {
      ctx.font = `${bossSize}px serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(boss.emoji, boss.x + wobbleX, boss.y);
    }

    // Boss 名稱標籤（紅色粗體）
    ctx.font = 'bold 13px "Segoe UI", sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    ctx.strokeStyle = 'rgba(0,0,0,0.85)'; ctx.lineWidth = 3;
    ctx.strokeText(boss.name, boss.x + wobbleX, boss.y + r * 1.7 + 4);
    ctx.fillStyle = '#ff8888';
    ctx.fillText(boss.name, boss.x + wobbleX, boss.y + r * 1.7 + 4);
  }

  // ── Boss 警告動畫 ────────────────────────────
  function drawBossWarning() {
    const W = gW, H = gH;
    const { age, emoji, name, spriteKey } = bossWarningAnim;
    const t = age / 1000; // seconds elapsed
    const cx = W / 2, cy = H / 2;

    // 紅色脈動遮罩
    const pulse = Math.abs(Math.sin(age / 220 * Math.PI));
    ctx.save();
    ctx.fillStyle = `rgba(160,0,0,${pulse * 0.28})`;
    ctx.fillRect(0, 0, W, H);

    // ⚠️ BOSS 來襲！文字（上下跳動）
    const bounce = Math.sin(age / 180 * Math.PI) * 6;
    const warnScale = 1.0 + Math.sin(age / 260 * Math.PI) * 0.06;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `bold ${Math.round(54 * warnScale)}px "Segoe UI", sans-serif`;
    ctx.shadowColor = '#ff0000'; ctx.shadowBlur = 28;
    ctx.fillStyle = '#ffee00';
    ctx.fillText('⚠️ BOSS 來襲！', cx, cy - 90 + bounce);

    // Boss 圖片（優先使用精靈圖，從小放大飛入）
    const bossScale = Math.min(1, age / 1400) * 1.0;
    const by = cy + 10 + bounce * 0.5;
    ctx.shadowColor = '#ff4400'; ctx.shadowBlur = 40;
    const { img: warnImg } = spriteKey ? Sprites.getDir(spriteKey, 'down') : { img: null };
    if (warnImg) {
      const bSz = Math.max(4, 124 * bossScale);
      ctx.drawImage(warnImg, cx - bSz / 2, by - bSz / 2, bSz, bSz);
    } else {
      ctx.font = `${Math.round(90 * bossScale)}px serif`;
      ctx.fillText(emoji, cx, by);
    }

    // Boss 名稱
    const nameAlpha = Math.min(1, (age - 500) / 600);
    if (nameAlpha > 0) {
      ctx.globalAlpha = nameAlpha;
      ctx.font = 'bold 32px "Segoe UI", sans-serif';
      ctx.fillStyle = '#ff9090';
      ctx.shadowColor = '#ff0000'; ctx.shadowBlur = 20;
      ctx.fillText(name, cx, cy + 96 + bounce * 0.3);
    }
    ctx.restore();
  }

  // ── Boss 勝利動畫 ────────────────────────────
  function drawBossVictory() {
    const W = gW, H = gH;
    const { age, duration, emoji, name, confetti } = bossVictoryAnim;
    const t = age / duration; // 0→1

    // 短暫白色閃光
    const flashAlpha = Math.max(0, 0.65 - t * 1.8);
    if (flashAlpha > 0) {
      ctx.save();
      ctx.fillStyle = `rgba(255,255,200,${flashAlpha})`;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }

    // 彩花撒落
    ctx.save();
    ctx.font = '28px serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    // 彩帶粒子（僅在無 Three.js 時繪製 2D Emoji 彩帶）
    if (typeof FX3D === 'undefined') {
      for (const c of confetti) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - t * 1.4);
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rot);
        ctx.fillText(c.emoji, 0, 0);
        ctx.restore();
      }
    }
    ctx.restore();

    // 勝利文字（淡入再淡出）
    const textAlpha = Math.min(1, t * 3.5) * Math.max(0, 1 - (t - 0.65) / 0.35);
    if (textAlpha > 0) {
      ctx.save();
      ctx.globalAlpha = textAlpha;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = 'bold 48px "Segoe UI", sans-serif';
      ctx.fillStyle = '#FFD700';
      ctx.shadowColor = '#ff8c00'; ctx.shadowBlur = 28;
      ctx.fillText('🎉 太厲害了！', W / 2, H / 2 - 55);
      ctx.font = 'bold 33px "Segoe UI", sans-serif';
      ctx.fillStyle = '#ffe0a0';
      ctx.shadowColor = '#ff6600'; ctx.shadowBlur = 18;
      ctx.fillText(`打倒了 ${emoji} ${name}！`, W / 2, H / 2 + 8);
      ctx.restore();
    }
  }

  // 依子彈屬性回傳固定顏色：一般亮藍、爆擊金黃
  function getBulletColors(b) {
    if (b.isCritType) return { main: '#FFD700', trail: 'rgba(255,215,0,',   stroke: 'rgba(255,220,50,0.9)'  }; // 金黃
    if (b.isSplit)    return { main: '#ff9f43', trail: 'rgba(255,159,67,',  stroke: 'rgba(255,180,80,0.9)'  }; // 橘色
    return                   { main: '#00BFFF', trail: 'rgba(0,191,255,',   stroke: 'rgba(50,210,255,0.9)'  }; // 亮藍
  }

  function drawBullet(b) {
    const { main: bMain, trail: bTrail, stroke: bStroke } = getBulletColors(b);
    // 軌跡（低效能模式下跳過）
    if (!isLowPerf()) {
      b.trail.forEach((pt, i) => {
        const alpha = (1 - i / b.trail.length) * 0.48;
        const radius = b.radius * (1 - i / b.trail.length * 0.55);
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, radius, 0, Math.PI * 2);
        ctx.fillStyle = `${bTrail}${alpha})`;
        ctx.fill();
      });
      // 外層柔和光暈
      const halo = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.radius * 2.2);
      halo.addColorStop(0, `${bTrail}0.55)`);
      halo.addColorStop(1, `${bTrail}0)`);
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.radius * 2.2, 0, Math.PI * 2);
      ctx.fillStyle = halo;
      ctx.fill();
    }
    // Main bullet + white-hot core
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
    ctx.fillStyle = bMain;
    ctx.fill();
    ctx.strokeStyle = bStroke;
    ctx.lineWidth = 1.8;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(b.x, b.y, b.radius * 0.45, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.fill();
  }

  // ── ⚡ 暴擊爆發指示器 ────────────────────────────
  function drawCritBuffIndicator() {
    const W = gW, H = gH;
    const t = Date.now() / 1000;
    const pulse = 0.5 + Math.sin(t * 4) * 0.5; // 快速脈動 0~1

    ctx.save();
    // 金色邊框光暈
    ctx.strokeStyle = `rgba(255, 210, 0, ${0.3 + pulse * 0.5})`;
    ctx.lineWidth = 6 + pulse * 4;
    ctx.shadowColor = '#FFD700';
    ctx.shadowBlur = 30 + pulse * 20;
    ctx.strokeRect(4, 4, W - 8, H - 8);

    // 四角閃爍電弧
    const corners = [[20, 20], [W - 20, 20], [20, H - 20], [W - 20, H - 20]];
    ctx.globalAlpha = 0.6 + pulse * 0.4;
    ctx.fillStyle = '#FFE566';
    ctx.shadowColor = '#FFAA00';
    ctx.shadowBlur = 18;
    for (const [cx, cy] of corners) {
      ctx.beginPath();
      ctx.arc(cx, cy, 5 + pulse * 4, 0, Math.PI * 2);
      ctx.fill();
    }

    // 玩家旁邊閃爍標記
    const iconX = player.x + 30, iconY = player.y - 36;
    ctx.globalAlpha = 0.85 + pulse * 0.15;
    ctx.font = `bold ${18 + pulse * 4}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#FFD700';
    ctx.shadowColor = '#FF8800';
    ctx.shadowBlur = 14 + pulse * 8;
    ctx.fillText('⚡', iconX, iconY);

    ctx.restore();
  }

  // ── ⚡ 閃電鏈視覺效果 ───────────────────────────
  function drawLightningBolt(x1, y1, x2, y2, alpha, thin = false) {
    const segs = 11;
    const pts = [{ x: x1, y: y1 }];
    const perpAngle = Math.atan2(y2 - y1, x2 - x1) + Math.PI / 2;
    const jitterAmp = thin ? 10 : 30;
    for (let i = 1; i < segs; i++) {
      const t = i / segs;
      const px = x1 + (x2 - x1) * t;
      const py = y1 + (y2 - y1) * t;
      const jitter = (Math.random() - 0.5) * jitterAmp;
      pts.push({ x: px + Math.cos(perpAngle) * jitter, y: py + Math.sin(perpAngle) * jitter });
    }
    pts.push({ x: x2, y: y2 });

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (!thin) {
      // 最外層大光暈（深紫藍）
      ctx.globalAlpha = alpha * 0.2;
      ctx.strokeStyle = '#6633cc';
      ctx.lineWidth = 22;
      ctx.shadowColor = '#3300aa';
      ctx.shadowBlur = 40;
      ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
      ctx.stroke();
    }

    // 外層光暈（藍紫）
    ctx.globalAlpha = alpha * (thin ? 0.25 : 0.45);
    ctx.strokeStyle = '#8866ff';
    ctx.lineWidth = thin ? 5 : 13;
    ctx.shadowColor = '#5544ff';
    ctx.shadowBlur = thin ? 14 : 32;
    ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.stroke();

    // 中層（亮青藍）
    ctx.globalAlpha = alpha * (thin ? 0.5 : 0.8);
    ctx.strokeStyle = '#44ddff';
    ctx.lineWidth = thin ? 2.5 : 5;
    ctx.shadowColor = '#00bbff';
    ctx.shadowBlur = thin ? 10 : 20;
    ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.stroke();

    // 核心（純白）
    ctx.globalAlpha = alpha * (thin ? 0.7 : 1);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = thin ? 1 : 2;
    ctx.shadowColor = '#aaeeff';
    ctx.shadowBlur = thin ? 6 : 10;
    ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.stroke();

    // 主閃電上隨機 2~3 條分支電弧
    if (!thin) {
      const branchCount = 2 + Math.floor(Math.random() * 2);
      for (let b = 0; b < branchCount; b++) {
        const startIdx = 2 + Math.floor(Math.random() * (pts.length - 4));
        const sp = pts[startIdx];
        const angle = perpAngle + (Math.random() - 0.5) * Math.PI * 0.6;
        const len = 18 + Math.random() * 36;
        drawLightningBolt(sp.x, sp.y, sp.x + Math.cos(angle) * len, sp.y + Math.sin(angle) * len, alpha * 0.6, true);
      }
    }

    ctx.restore();
  }

  function drawLightningEffect(le) {
    const alpha = Math.max(0, 1 - le.age / le.maxAge);

    // 主角發射點：小型電光圈（不遮住角色）
    ctx.save();
    ctx.globalAlpha = alpha * 0.55;
    ctx.strokeStyle = '#88eeff';
    ctx.lineWidth = 2;
    ctx.shadowColor = '#44aaff';
    ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.arc(le.fromX, le.fromY, 14 + (1 - alpha) * 6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // 每條閃電連線
    for (const t of le.targets) {
      drawLightningBolt(le.fromX, le.fromY, t.x, t.y, alpha);
      // 目標點爆閃
      ctx.save();
      const tr = 5 + (1 - alpha) * 10;
      ctx.globalAlpha = alpha * 0.4;
      ctx.shadowColor = '#44aaff';
      ctx.shadowBlur = 28;
      ctx.fillStyle = '#6699ff';
      ctx.beginPath(); ctx.arc(t.x, t.y, tr * 2, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = alpha * 0.85;
      ctx.fillStyle = '#cceeff';
      ctx.shadowBlur = 10;
      ctx.beginPath(); ctx.arc(t.x, t.y, tr * 0.8, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }

  function drawBossBullet(bb) {
    ctx.save();
    // 光暈（低效能模式跳過）
    if (!isLowPerf()) {
      const grad = ctx.createRadialGradient(bb.x, bb.y, 0, bb.x, bb.y, bb.radius * 2.5);
      const inner = bb.isHomingBoss ? 'rgba(255,120,0,0.7)' : 'rgba(255,40,40,0.7)';
      grad.addColorStop(0, inner);
      grad.addColorStop(1, 'rgba(255,0,0,0)');
      ctx.beginPath();
      ctx.arc(bb.x, bb.y, bb.radius * 2.5, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
    }
    // 主體
    ctx.beginPath();
    ctx.arc(bb.x, bb.y, bb.radius, 0, Math.PI * 2);
    ctx.fillStyle = bb.isHomingBoss ? '#FF6600' : '#FF2222';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,160,160,0.9)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  const GEM_SPRITE = { 1: 'gem_common', 3: 'gem_rare', 10: 'gem_legendary' };

  function drawGem(g) {
    const bob = Math.sin(g.age * 3) * 3;
    const cx = g.x, cy = g.y + bob;
    const r = g.radius;

    // ── 優先使用手繪風寶石精靈圖 ────────────────
    const gg = Config.XP_GEM.gemGlow;
    const glowRgb = gg[g.value] || gg[1];
    const gemImg = Sprites.get(GEM_SPRITE[g.value] || 'gem_common');
    if (gemImg) {
      if (g.value >= 3 && !isLowPerf()) {
        const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r * 2.8);
        grad.addColorStop(0, `rgba(${glowRgb},0.48)`);
        grad.addColorStop(1, `rgba(${glowRgb},0)`);
        ctx.beginPath(); ctx.arc(cx, cy, r * 2.8, 0, Math.PI * 2);
        ctx.fillStyle = grad; ctx.fill();
      }
      const gSz = g.value >= 10 ? r * 3.4 : (g.value >= 3 ? r * 2.9 : r * 2.5);
      ctx.drawImage(gemImg, cx - gSz / 2, cy - gSz / 2, gSz, gSz);
      return;
    }

    // ── 程式繪圖備援 ────────────────────────
    const gc = Config.XP_GEM.gemColors;
    const color = gc[g.value] || gc[1];

    if (color === 'diamond') {
      if (!isLowPerf()) {
        const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r * 3.5);
        grad.addColorStop(0, 'rgba(200,240,255,0.6)');
        grad.addColorStop(1, 'rgba(200,240,255,0)');
        ctx.beginPath(); ctx.arc(cx, cy, r * 3.5, 0, Math.PI * 2);
        ctx.fillStyle = grad; ctx.fill();
      }
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(Math.PI / 4 + g.age * 0.8);
      ctx.beginPath();
      ctx.rect(-r * 0.85, -r * 0.85, r * 1.7, r * 1.7);
      const dGrad = ctx.createLinearGradient(-r, -r, r, r);
      dGrad.addColorStop(0, '#FFFFFF'); dGrad.addColorStop(0.35, '#C8F8FF');
      dGrad.addColorStop(0.65, '#88DDFF'); dGrad.addColorStop(1, '#FFFFFF');
      ctx.fillStyle = dGrad; ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.restore();
      return;
    }
    if (g.value >= 3 && !isLowPerf()) {
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r * 2.8);
      grad.addColorStop(0, `rgba(${glowRgb},0.45)`);
      grad.addColorStop(1, `rgba(${glowRgb},0)`);
      ctx.beginPath(); ctx.arc(cx, cy, r * 2.8, 0, Math.PI * 2);
      ctx.fillStyle = grad; ctx.fill();
    }
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = color; ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 1.5; ctx.stroke();
  }

  function drawOrbit() {
    const oc = Config.ORBIT;
    const lowPerf = isLowPerf();
    for (const angle of player.orbitAngles) {
      const ox = player.x + Math.cos(angle) * oc.radius;
      const oy = player.y + Math.sin(angle) * oc.radius;
      // 光暈（低效能模式下跳過）
      if (!lowPerf) {
        const grad = ctx.createRadialGradient(ox, oy, 0, ox, oy, oc.orbRadius * 2);
        grad.addColorStop(0, 'rgba(255,165,0,0.9)');
        grad.addColorStop(1, 'rgba(255,165,0,0)');
        ctx.beginPath(); ctx.arc(ox, oy, oc.orbRadius * 2, 0, Math.PI*2);
        ctx.fillStyle = grad; ctx.fill();
      }
      // Core（始終繪製）
      ctx.beginPath(); ctx.arc(ox, oy, oc.orbRadius, 0, Math.PI*2);
      ctx.fillStyle = oc.color; ctx.fill();
    }
  }

  const ITEM_EMOJI  = { magnet: '🧲', bomb: '💣', heart: '💖' };
  const ITEM_GLOW   = { magnet: '#74b9ff', bomb: '#fd79a8', heart: '#ff7675' };
  const ITEM_SPRITE = { magnet: 'item_magnet', bomb: 'item_bomb', heart: 'item_heart' };

  function drawItem(it) {
    const emoji = ITEM_EMOJI[it.type] || '?';
    const glow  = ITEM_GLOW[it.type]  || '#fff';
    const pulse = 0.75 + Math.sin(Date.now() / 280) * 0.25;
    const bob   = Math.sin(Date.now() / 240 + it.x) * 2.5;
    const iSize = it.radius * 2.5;
    ctx.save();
    // Glow ring
    ctx.globalAlpha = pulse * 0.55;
    ctx.beginPath();
    ctx.arc(it.x, it.y + bob, it.radius + 7, 0, Math.PI * 2);
    ctx.fillStyle = glow;
    ctx.fill();
    // 道具永久顯示，不淡出；優先使用精靈圖
    ctx.globalAlpha = 1;
    const itemImg = Sprites.get(ITEM_SPRITE[it.type]);
    if (itemImg) {
      ctx.drawImage(itemImg, it.x - iSize / 2, it.y + bob - iSize / 2, iSize, iSize);
    } else {
      ctx.font = `${it.radius * 2.2}px serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(emoji, it.x, it.y + bob);
    }
    ctx.restore();
  }

  function drawFloatTexts() {
    for (const ft of floatTexts) {
      const t = ft.age / ft.maxAge;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - t * t);
      ctx.font = 'bold 15px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const yOff = ft.y - t * 55;
      ctx.strokeStyle = 'rgba(0,0,0,0.65)';
      ctx.lineWidth = 3;
      ctx.strokeText(ft.text, ft.x, yOff);
      ctx.fillStyle = '#FFE66D';
      ctx.fillText(ft.text, ft.x, yOff);
      ctx.restore();
    }
  }

  // ── HUD ─────────────────────────────────────
  function updateHUD() {
    document.getElementById('hp-bar-fill').style.width = `${(player.hp / player.maxHp) * 100}%`;
    document.getElementById('hp-text').textContent = `${Math.ceil(player.hp)}/${player.maxHp}`;
    document.getElementById('xp-bar-fill').style.width = `${(xp / xpToNext) * 100}%`;
    document.getElementById('lv-display').textContent = `Lv.${playerLevel}`;
    const killNumEl = document.getElementById('kill-num');
    if (killNumEl) killNumEl.textContent = kills;
    // Timer
    const mins = Math.floor(gameTime / 60), secs = Math.floor(gameTime % 60);
    document.getElementById('timer-display').textContent =
      `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    // Active upgrades strip
    const upgradesEl = document.getElementById('upgrades-display');
    if (upgradesEl) {
      const active = UPGRADE_DEFS.filter(d => Upgrades.lvOf(d.id) > 0);
      upgradesEl.innerHTML = active.map(d =>
        `<span class="hud-upg" title="${d.name}">${Upgrades.getIcon(d.id)}<sub>${Upgrades.lvOf(d.id)}</sub></span>`
      ).join('');
    }
  }

  // ── Game Clear ───────────────────────────────
  function showGameClear() {
    state = 'GAMECLEAR';
    cancelAnimationFrame(rafId);
    Audio.stopBgMusic();
    Audio.stopBossBgMusic();
    if (typeof FX3D !== 'undefined') FX3D.confettiShower();
    Audio.playLevelUp();
    hideEl('hud'); hideEl('joystick-zone');
    document.getElementById('boss-hpbar').classList.add('hidden');
    if (typeof FX3D !== 'undefined') FX3D.setBossMode(false);
    const mins = Math.floor(gameTime / 60), secs = Math.floor(gameTime % 60);
    document.getElementById('gc-time').textContent = `⏱ 生存時間：${String(mins).padStart(2,'0')}:${String(secs).padStart(2,'0')}`;
    document.getElementById('gc-kills').textContent = `💀 擊殺數：${kills}`;
    showEl('screen-gameclear');
    if (window.NickBlogProgress) {
      window.NickBlogProgress.record('english-word-game', {
        event: 'complete', score: kills, level: playerLevel, seconds: gameTime
      });
    }
  }

  // ── Game Over ────────────────────────────────
  function endGame() {
    state = 'GAMEOVER';
    cancelAnimationFrame(rafId);
    Audio.stopBgMusic();
    Audio.stopBossBgMusic();
    Audio.playGameOver();
    hideEl('hud'); hideEl('joystick-zone');
    document.getElementById('boss-hpbar').classList.add('hidden');
    if (typeof FX3D !== 'undefined') FX3D.setBossMode(false);

    // Save high score
    const data = loadData();
    const lv = chosenLevel;
    let newRecord = false;
    if (kills > (data.highScore[lv] || 0)) { data.highScore[lv] = kills; newRecord = true; }
    if (gameTime > (data.bestTime[lv] || 0)) { data.bestTime[lv] = gameTime; }
    saveData(data);
    if (window.NickBlogProgress) {
      window.NickBlogProgress.record('english-word-game', {
        event: 'result', score: kills, level: playerLevel, seconds: gameTime
      });
    }

    const mins = Math.floor(gameTime / 60), secs = Math.floor(gameTime % 60);
    document.getElementById('go-time').textContent = `⏱ 生存時間：${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    document.getElementById('go-kills').textContent = `💀 擊殺數：${kills}`;
    document.getElementById('go-level').textContent = `⬆️ 到達等級：${playerLevel}`;
    const recEl = document.getElementById('go-newrecord');
    newRecord ? recEl.classList.remove('hidden') : recEl.classList.add('hidden');
    // Store current game stats for name entry
    window._pendingScore = { kills, time: gameTime, level: playerLevel };
    window._scoreSaved = false;
    document.getElementById('go-name-input').value = '';
    document.getElementById('go-name-saved').classList.add('hidden');
    document.getElementById('go-name-save').disabled = false;
    showEl('screen-gameover');
  }

  // ── localStorage ─────────────────────────────
  const SK = Config.STORAGE_KEY;
  function defaultData() {
    return {
      highScore: { elementary: 0, middle: 0, high: 0, toeic600: 0, toeic999: 0 },
      bestTime:  { elementary: 0, middle: 0, high: 0, toeic600: 0, toeic999: 0 },
      leaderboard: []
    };
  }
  function loadData() {
    try { return JSON.parse(localStorage.getItem(SK)) || defaultData(); }
    catch { return defaultData(); }
  }
  function saveData(d) { localStorage.setItem(SK, JSON.stringify(d)); }

  function saveLeaderboardEntry(name, killCount, time, level) {
    const data = loadData();
    if (!data.leaderboard) data.leaderboard = [];
    const mins = Math.floor(time / 60), secs = Math.floor(time % 60);
    data.leaderboard.push({
      name: name || '匿名',
      kills: killCount,
      time: `${String(mins).padStart(2,'0')}:${String(secs).padStart(2,'0')}`,
      level,
      date: new Date().toLocaleDateString('zh-TW'),
    });
    // Keep top 20 by kills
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
    const medals = ['🥇','🥈','🥉'];
    el.innerHTML = list.map((entry, i) => `
      <div class="lb-entry">
        <span class="lb-rank">${medals[i] || (i+1)}</span>
        <span class="lb-name">${entry.name}</span>
        <span class="lb-score">💀${entry.kills}</span>
        <span class="lb-level">Lv.${entry.level}</span>
        <span class="lb-level" style="color:#aaa;font-size:0.75rem">${entry.date}</span>
      </div>
    `).join('');
  }

  // ── UI Helpers ───────────────────────────────
  // overlay IDs 清單，任何一個 active 時就禁止 joystick 攔截點擊
  const OVERLAY_IDS = ['quiz-overlay', 'upgrade-overlay', 'pause-overlay', 'word-reveal', 'screen-gameover', 'screen-gameclear', 'screen-menu'];

  window._syncJoystickPointer = function() {
    const jz = document.getElementById('joystick-zone');
    if (!jz) return;
    const anyActive = OVERLAY_IDS.some(id => {
      const el = document.getElementById(id);
      return el && el.classList.contains('active') && !el.classList.contains('hidden');
    });
    jz.style.pointerEvents = anyActive ? 'none' : '';
  }

  function showEl(id) {
    const el = document.getElementById(id);
    el.classList.remove('hidden');
    el.classList.add('active');
    window._syncJoystickPointer();
  }
  function hideEl(id) {
    const el = document.getElementById(id);
    el.classList.add('hidden');
    el.classList.remove('active');
    window._syncJoystickPointer();
  }

  // ── Menu & Button Events ──────────────────────
  function init() {
    Sprites.load();     // pre-load image assets
    Audio.initVoices(); // pre-load TTS voice list
    Audio.preloadBgm(); // pre-load MP3 background music
    // 等第一次用戶互動後才播 menu BGM（瀏覽器 autoplay 政策）
    const _startMenuBgm = () => {
      Audio.playMenuBgMusic();
      document.removeEventListener('click', _startMenuBgm);
      document.removeEventListener('touchstart', _startMenuBgm);
    };
    document.addEventListener('click', _startMenuBgm);
    document.addEventListener('touchstart', _startMenuBgm);
    setupTouch();

    // Difficulty buttons
    document.getElementById('diff-btns').addEventListener('click', e => {
      const btn = e.target.closest('.diff-btn');
      if (!btn) return;
      document.querySelectorAll('.diff-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      chosenLevel = btn.dataset.level;
      Audio.playClick();
      showHighScore();
    });

    document.getElementById('btn-play').addEventListener('click', () => {
      Audio.playClick();
      startGame(chosenLevel);
    });
    document.getElementById('btn-restart').addEventListener('click', () => {
      Audio.playClick();
      hideEl('screen-gameover');
      startGame(chosenLevel);
    });
    document.getElementById('btn-menu').addEventListener('click', () => {
      Audio.playClick();
      Audio.stopBgMusic();
      Audio.stopBossBgMusic();
      Audio.playMenuBgMusic();
      hideEl('screen-gameover');
      showHighScore();
      updateReviewBadge();
      showEl('screen-menu');
    });

    document.getElementById('btn-clear-restart').addEventListener('click', () => {
      Audio.playClick();
      hideEl('screen-gameclear');
      startGame(chosenLevel);
    });
    document.getElementById('btn-clear-menu').addEventListener('click', () => {
      Audio.playClick();
      Audio.playMenuBgMusic();
      hideEl('screen-gameclear');
      showHighScore();
      updateReviewBadge();
      showEl('screen-menu');
    });

    document.getElementById('btn-sound').addEventListener('click', () => {
      const muted = Audio.toggleMute();
      const iconEl = document.getElementById('btn-sound-icon');
      if (iconEl) iconEl.src = muted ? 'assets/sprites/ui_sound_off.svg' : 'assets/sprites/ui_sound_on.svg';
      if (!muted) Audio.playClick();
    });

    document.getElementById('btn-pause').addEventListener('click', () => {
      Audio.playClick();
      togglePause();
    });

    // ── Review Panel ──────────────────────────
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
        ? Levels.getQuestions(chosenLevel)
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
      const area = document.getElementById('rv-quiz-area');
      const progEl = document.getElementById('rv-quiz-progress');
      const wordEl = document.getElementById('rv-quiz-word');
      const optsEl = document.getElementById('rv-quiz-opts');
      const fbEl   = document.getElementById('rv-quiz-feedback');
      fbEl.classList.add('hidden');
      rvQuizLocked = false;

      if (rvQuizIdx >= rvQuizItems.length) {
        progEl.textContent = `🎉 練習完成！`;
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
            fbEl.textContent = '🎉 答對了！';
          } else {
            btn.classList.add('wrong');
            Audio.playMiss();
            fbEl.textContent = `❌ 正解：${item.translation}`;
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

    document.getElementById('btn-review').addEventListener('click', () => {
      Audio.playClick();
      exitReviewQuizMode();
      renderReviewList();
      showEl('review-panel');
    });
    document.getElementById('rv-close-btn').addEventListener('click', () => {
      Audio.playClick();
      exitReviewQuizMode();
      hideEl('review-panel');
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
        el.innerHTML = '<div class="rv-empty">尚未有答錯的紀錄 🎉</div>';
        return;
      }
      el.innerHTML = list.map((item, i) =>
        `<div class="rv-item">
          <span class="rv-badge">×${item.wrongCount}</span>
          <button class="rv-speak" data-idx="${i}" title="播放發音">🔊</button>
          <div class="rv-info">
            <span class="rv-word">${item.word}</span>
            ${item.phonetic ? `<span class="rv-phon">[${item.phonetic}]</span>` : ''}
          </div>
          <span class="rv-cn">${item.translation}</span>
        </div>`
      ).join('');
      el.querySelectorAll('.rv-speak').forEach(btn => {
        btn.addEventListener('click', () => {
          const item = WrongWords.getAll()[parseInt(btn.dataset.idx)];
          if (item) Audio.speakSpelled(item.word, item.translation);
        });
      });
    }

    // 顯示選單時更新徽章數字
    updateReviewBadge();

    // ── Custom Word Panel ─────────────────────
    document.getElementById('btn-custom-words').addEventListener('click', () => {
      Audio.playClick();
      renderCustomWordList();
      showEl('custom-word-panel');
    });
    document.getElementById('cw-close-btn').addEventListener('click', () => {
      Audio.playClick();
      hideEl('custom-word-panel');
    });
    document.getElementById('cw-add-btn').addEventListener('click', addCustomWordFromInput);
    document.getElementById('cw-cn').addEventListener('keydown', e => {
      if (e.key === 'Enter') addCustomWordFromInput();
    });

    // ── 匯出（純文字，每行 "英文,中文"）──────
    document.getElementById('cw-export-btn').addEventListener('click', () => {
      Audio.playClick();
      const text = CustomWords.exportText();
      if (!text) { alert('⚠️ 目前沒有任何單字可匯出'); return; }
      const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
      const url  = URL.createObjectURL(blob);
      const a    = document.createElement('a');
      a.href = url;
      a.download = `kk_words_${new Date().toISOString().slice(0,10)}.txt`;
      a.click();
      URL.revokeObjectURL(url);
    });

    // ── 匯入按鈕：展開/收起文字區 ────────────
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
        alert(`⚠️ ${result.error}`);
        return;
      }
      Audio.playHit(1);
      const skipMsg = result.skipped > 0 ? `（略過 ${result.skipped} 個重複）` : '';
      alert(`✅ 匯入成功！新增 ${result.added} 個單字${skipMsg}，共 ${result.total} 個`);
      document.getElementById('cw-import-area').classList.add('hidden');
      renderCustomWordList();
    });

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
          <button class="cw-speak" data-idx="${i}" title="播放發音">🔊</button>
          <span class="cw-word">${item.word}</span>
          <span class="cw-cn">${item.translation}</span>
          <button class="cw-del" data-idx="${i}">✕</button>
        </div>`
      ).join('');
      el.querySelectorAll('.cw-del').forEach(btn => {
        btn.addEventListener('click', () => {
          CustomWords.remove(parseInt(btn.dataset.idx));
          renderCustomWordList();
        });
      });
      el.querySelectorAll('.cw-speak').forEach(btn => {
        btn.addEventListener('click', () => {
          const item = CustomWords.getAll()[parseInt(btn.dataset.idx)];
          if (item) Audio.speakAsync(item.word).then(() => Audio.speakChinese(item.translation));
        });
      });
    }

    document.getElementById('pause-overlay').addEventListener('click', (e) => {
      // 點擊背景繼續遊戲（但不要讓按鈕點擊冒泡觸發）
      if (e.target === document.getElementById('pause-overlay')) togglePause();
    });

    document.getElementById('btn-pause-resume').addEventListener('click', (e) => {
      e.stopPropagation();
      Audio.playClick();
      if (state === 'PAUSED') togglePause();
    });

    document.getElementById('btn-pause-to-menu').addEventListener('click', (e) => {
      e.stopPropagation();
      Audio.playClick();
      // 停止遊戲並回主選單
      cancelAnimationFrame(rafId);
      Audio.stopBgMusic();
      Audio.stopBossBgMusic();
      Audio.playMenuBgMusic();
      state = 'MENU';
      hideEl('pause-overlay');
      hideEl('hud');
      hideEl('joystick-zone');
      document.getElementById('boss-hpbar').classList.add('hidden');
      document.getElementById('btn-pause').textContent = '⏸';
      showHighScore();
      updateReviewBadge();
      showEl('screen-menu');
    });

    window.addEventListener('keydown', e => {
      if (e.code === 'Escape') {
        if (state === 'PLAYING' || state === 'PAUSED') togglePause();
      }
      if (e.code === 'Backquote') showFps = !showFps; // ` 鍵切換 FPS 計數器
    });

    // Leaderboard button
    document.getElementById('btn-leaderboard').addEventListener('click', () => {
      renderLeaderboard();
      showEl('screen-leaderboard');
    });
    document.getElementById('btn-lb-close').addEventListener('click', () => {
      hideEl('screen-leaderboard');
    });
    // Name save button — 用 _scoreSaved flag 防重複儲存
    const _doSave = () => {
      if (window._scoreSaved) return;
      const name = document.getElementById('go-name-input').value.trim();
      if (!name) return;
      window._scoreSaved = true;
      const btn = document.getElementById('go-name-save');
      btn.disabled = true;
      const s = window._pendingScore || {};
      saveLeaderboardEntry(name, s.kills || 0, s.time || 0, s.level || 1);
      document.getElementById('go-name-saved').classList.remove('hidden');
    };
    document.getElementById('go-name-save').addEventListener('click', _doSave);
    document.getElementById('go-name-save').addEventListener('touchend', (e) => {
      e.preventDefault();
      _doSave();
    });

    showHighScore();
  }

  function showHighScore() {
    const data = loadData();
    const lv = chosenLevel;
    const hs = data.highScore[lv] || 0;
    const bt = data.bestTime[lv] || 0;
    const mins = Math.floor(bt / 60), secs = Math.floor(bt % 60);
    const el = document.getElementById('highscore-text');
    if (hs > 0) {
      el.textContent = `最高擊殺：${hs}　最長生存：${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    } else {
      el.textContent = '快來挑戰吧！';
    }
  }

  // 直接在 IIFE 內呼叫 init()（腳本在 body 底部，DOM 已就緒）
  init();
  return { init };
})();
