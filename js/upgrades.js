/* ════════════════════════════════════════════
   upgrades.js — 升級定義與管理
   ════════════════════════════════════════════ */

const UPGRADE_DEFS = [
  // ── Tier 1 (基礎) ──────────────────────────────────────────────
  { id:'multishot', name:'多重射擊', emoji:'💥', maxLevel:5, tier:1,
    desc: l => {
      const dirs = ['→前','←後','↑上','↓下','↗斜'];
      return `射出 ${l+1} 發：${dirs.slice(0, l+1).join(' ')}`;
    },
    apply: (p,l) => { p.multiShot = l+1; }, bg:'#c0392b' },

  { id:'firerate', name:'射速提升', emoji:'⚡', maxLevel:5, tier:1,
    desc: l => { const t=[1200,900,700,500,350,300]; return `射擊間隔：${t[l]}ms`; },
    apply: (p,l) => { const t=[1200,900,700,500,350,300]; p.shootInterval=t[l]; }, bg:'#e67e22' },

  { id:'bulletspeed', name:'子彈加速', emoji:'🚀', maxLevel:3, tier:1,
    desc: l => `子彈速度 +${l*80}`,
    apply: (p,l) => { p.bulletSpeed = Config.PLAYER.bulletSpeed + l*80; }, bg:'#f39c12' },

  { id:'damage', name:'傷害強化', emoji:'⚔️', maxLevel:3, tier:1,
    desc: l => { const v=[2,3,4]; return `每發傷害：${v[l-1]}`; },
    apply: (p,l) => { const v=[2,3,4]; p.damage=v[l-1]; }, bg:'#8e44ad' },

  { id:'speed', name:'移速提升', emoji:'👟', maxLevel:3, tier:1,
    desc: l => `移動速度 +${l*30}`,
    apply: (p,l) => { p.speed = Config.PLAYER.speed + l*30; }, bg:'#27ae60' },

  { id:'magnet', name:'XP磁鐵', emoji:'🧲', maxLevel:3, tier:1,
    desc: l => `吸收範圍 +${l*60}px`,
    apply: (p,l) => { p.xpMagnetRadius = Config.PLAYER.xpMagnetRadius + l*60; }, bg:'#2c3e50' },

  { id:'maxhp', name:'生命強化', emoji:'💖', maxLevel:3, tier:1,
    desc: l => `最大HP +5，立即回復 2`,
    apply: (p,l) => { p.maxHp += 5; p.hp = Math.min(p.hp + 2, p.maxHp); }, bg:'#e84393' },

  // ── Tier 2 (進階 — 需要基礎技能達到條件) ────────────────────────
  { id:'orbit', name:'護盾光球', emoji:'🌀', maxLevel:3, tier:2,
    requires: { speed: 2 },
    desc: l => `${[3,6,9][l-1]} 個護盾光球環繞`,
    apply: (p,l) => {
      p.orbitCount = l*3;
      p.orbitAngles = Array.from({length:p.orbitCount}, (_,i) => (i/p.orbitCount)*Math.PI*2);
    }, bg:'#16a085' },

  { id:'regen', name:'HP回復', emoji:'💚', maxLevel:3, tier:2,
    requires: { maxhp: 2 },
    desc: l => { const r=[0.2,0.4,0.6]; return `每秒回復 ${r[l-1]} HP`; },
    apply: (p,l) => { const r=[0.2,0.4,0.6]; p.hpRegenRate=r[l-1]; }, bg:'#1abc9c' },

  { id:'bulletsize', name:'子彈放大', emoji:'🔮', maxLevel:3, tier:2,
    requires: { bulletspeed: 2 },
    desc: l => `子彈半徑 ×${(1 + l*0.35).toFixed(2)}`,
    apply: (p,l) => { p.bulletSizeScale = 1 + l*0.35; }, bg:'#6c3483' },

  { id:'vampire', name:'吸血', emoji:'🧛', maxLevel:3, tier:2,
    requires: { maxhp: 2 },
    desc: l => `擊殺有 ${[8,15,25][l-1]}% 機率回復 1 HP`,
    apply: (p,l) => { p.vampireChance = [0.08,0.15,0.25][l-1]; }, bg:'#6d1212' },

  { id:'slowaura', name:'寒流氣場', emoji:'🌊', maxLevel:3, tier:2,
    requires: { magnet: 2 },
    desc: l => `附近敵人減速 ${[15,25,35][l-1]}%，每秒造成 ${[1,2,3][l-1]} 點傷害`,
    apply: (p,l) => { p.slowRadius = 160; p.slowFactor = [0.85,0.75,0.65][l-1]; p.auraDamage = [1,2,3][l-1]; }, bg:'#1a6a9a' },

  { id:'freeze', name:'冰凍子彈', emoji:'❄️', maxLevel:3, tier:2,
    requires: { firerate: 2 },
    desc: l => `命中讓敵人凍結 ${[0.6,1.0,1.5][l-1]} 秒`,
    apply: (p,l) => { p.freezeDuration = [0.6,1.0,1.5][l-1]; }, bg:'#0984e3' },

  { id:'xpboost', name:'XP倍增', emoji:'💫', maxLevel:3, tier:2,
    requires: { magnet: 2 },
    desc: l => `獲得 XP ×${[1.3,1.6,2.0][l-1]}`,
    apply: (p,l) => { p.xpMultiplier = [1.3,1.6,2.0][l-1]; }, bg:'#6c5ce7' },

  { id:'crit', name:'爆擊', emoji:'🎯', maxLevel:3, tier:2,
    requires: { damage: 2 },
    desc: l => `${[15,25,40][l-1]}% 機率造成 3 倍傷害`,
    apply: (p,l) => { p.critChance = [0.15,0.25,0.40][l-1]; }, bg:'#d63031' },

  // ── Tier 3 (精英 — 需要進階技能或多項基礎技能) ───────────────────
  { id:'piercing', name:'穿透子彈', emoji:'🔱', maxLevel:1, tier:3,
    requires: { multishot: 3 },
    desc: () => '子彈可穿透敵人',
    apply: p => { p.piercing = true; }, bg:'#2980b9' },

  { id:'explosion', name:'爆炸連鎖', emoji:'💣', maxLevel:1, tier:3,
    requires: { damage: 3 },
    desc: () => '敵人死亡時爆炸傷周圍',
    apply: p => { p.hasExplosion = true; }, bg:'#d35400' },

  { id:'homing', name:'追蹤子彈', emoji:'🪃', maxLevel:1, tier:3,
    requires: { multishot: 3, firerate: 3 },
    desc: () => '子彈自動轉向最近敵人',
    apply: p => { p.homing = true; }, bg:'#1a5276' },

  { id:'burst', name:'星爆衝擊', emoji:'🌟', maxLevel:1, tier:3,
    requires: { multishot: 3, damage: 2 },
    desc: () => '每 8 秒自動發射 360° 子彈環',
    apply: p => { p.hasBurst = true; }, bg:'#7d6608' },

  { id:'chain', name:'閃電鏈', emoji:'⚡', maxLevel:3, tier:3,
    requires: { freeze: 1 },
    desc: l => l===1?'⚡ 閃電鏈 Lv1：命中後跳電1隻附近敵人（CD 1.2s）':l===2?'⚡ 閃電鏈 Lv2：縮短冷卻（CD 0.8s）':'⚡ 閃電鏈 Lv3：冷卻再縮短（CD 0.5s）',
    apply: (p,l) => { p.chainLevel = (p.chainLevel||0) + 1; }, bg:'#fdcb6e' },

  { id:'split', name:'分裂子彈', emoji:'🧬', maxLevel:1, tier:3,
    requires: { bulletsize: 3 },
    desc: () => '子彈命中後分裂成 3 顆小子彈',
    apply: p => { p.hasSplit = true; }, bg:'#00b894' },
];

const UPGRADE_ICONS = {
  multishot: `<svg class="upg-svg-icon" viewBox="0 0 64 64"><path d="M12 36L46 14L38 28L54 24L24 50L30 35Z" fill="#fb7185" stroke="#0f172a" stroke-width="2.6" stroke-linejoin="round"/><circle cx="48" cy="46" r="7" fill="#fde047" stroke="#0f172a" stroke-width="2.4"/><circle cx="16" cy="18" r="5.5" fill="#38bdf8" stroke="#0f172a" stroke-width="2.4"/></svg>`,
  firerate: `<svg class="upg-svg-icon" viewBox="0 0 64 64"><polygon points="36,6 14,36 30,36 24,58 50,26 34,26" fill="#fde047" stroke="#0f172a" stroke-width="2.6" stroke-linejoin="round"/><polygon points="34,13 21,32 31,32 28,46 42,29 32,29" fill="#fef9c3" opacity="0.7"/></svg>`,
  bulletspeed: `<svg class="upg-svg-icon" viewBox="0 0 64 64"><path d="M48 12C34 12 22 22 18 36L28 46C42 42 52 30 52 16Z" fill="#38bdf8" stroke="#0f172a" stroke-width="2.6" stroke-linejoin="round"/><circle cx="37" cy="27" r="5" fill="#e0f2fe" stroke="#0f172a" stroke-width="2.2"/><path d="M18 36L8 40L14 48L24 54L28 46Z" fill="#fb923c" stroke="#0f172a" stroke-width="2.4" stroke-linejoin="round"/></svg>`,
  damage: `<svg class="upg-svg-icon" viewBox="0 0 64 64"><path d="M48 10L54 16L28 42L22 36Z" fill="#e2e8f0" stroke="#0f172a" stroke-width="2.6" stroke-linejoin="round"/><path d="M18 32L32 46L27 51L13 37Z" fill="#f59e0b" stroke="#0f172a" stroke-width="2.6" stroke-linejoin="round"/><path d="M19 45L11 53" stroke="#78350f" stroke-width="5" stroke-linecap="round"/><path d="M19 45L11 53" stroke="#fbbf24" stroke-width="2" stroke-linecap="round"/></svg>`,
  speed: `<svg class="upg-svg-icon" viewBox="0 0 64 64"><path d="M10 38C18 38 22 24 30 24C36 24 38 30 46 32L54 36C56 38 56 44 50 44H12C9 44 8 40 10 38Z" fill="#4ade80" stroke="#0f172a" stroke-width="2.6" stroke-linejoin="round"/><path d="M8 22H22M6 29H18" stroke="#86efac" stroke-width="3.2" stroke-linecap="round"/></svg>`,
  magnet: `<svg class="upg-svg-icon" viewBox="0 0 64 64"><path d="M16 14V34C16 42.8 23.2 50 32 50C40.8 50 48 42.8 48 34V14H39V34C39 37.9 35.9 41 32 41C28.1 41 25 37.9 25 34V14Z" fill="#ef4444" stroke="#0f172a" stroke-width="2.6" stroke-linejoin="round"/><rect x="16" y="14" width="9" height="8" fill="#e2e8f0" stroke="#0f172a" stroke-width="2.4"/><rect x="39" y="14" width="9" height="8" fill="#e2e8f0" stroke="#0f172a" stroke-width="2.4"/></svg>`,
  maxhp: `<svg class="upg-svg-icon" viewBox="0 0 64 64"><path d="M32 54C32 54 10 39 10 23C10 15 16 9 23 9C27.5 9 30.5 11.5 32 14.5C33.5 11.5 36.5 9 41 9C48 9 54 15 54 23C54 39 32 54 32 54Z" fill="#f43f5e" stroke="#0f172a" stroke-width="2.6" stroke-linejoin="round"/><path d="M32 20V34M25 27H39" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/></svg>`,
  orbit: `<svg class="upg-svg-icon" viewBox="0 0 64 64"><ellipse cx="32" cy="32" rx="22" ry="11" transform="rotate(-25 32 32)" fill="none" stroke="#5eead4" stroke-width="3.5"/><circle cx="32" cy="32" r="9" fill="#2dd4bf" stroke="#0f172a" stroke-width="2.4"/><circle cx="15" cy="40" r="5" fill="#fde047" stroke="#0f172a" stroke-width="2"/><circle cx="49" cy="24" r="5" fill="#fde047" stroke="#0f172a" stroke-width="2"/></svg>`,
  regen: `<svg class="upg-svg-icon" viewBox="0 0 64 64"><rect x="25" y="12" width="14" height="40" rx="5" fill="#4ade80" stroke="#0f172a" stroke-width="2.6"/><rect x="12" y="25" width="40" height="14" rx="5" fill="#4ade80" stroke="#0f172a" stroke-width="2.6"/><rect x="26.5" y="14" width="11" height="36" rx="4" fill="#86efac" opacity="0.45"/></svg>`,
  bulletsize: `<svg class="upg-svg-icon" viewBox="0 0 64 64"><circle cx="32" cy="32" r="20" fill="#c084fc" stroke="#0f172a" stroke-width="2.6"/><circle cx="32" cy="32" r="12" fill="#e9d5ff" opacity="0.65"/><circle cx="25" cy="24" r="4.5" fill="#ffffff" opacity="0.85"/></svg>`,
  vampire: `<svg class="upg-svg-icon" viewBox="0 0 64 64"><path d="M32 10C32 10 15 30 15 41C15 50.4 22.6 56 32 56C41.4 56 49 50.4 49 41C49 30 32 10 32 10Z" fill="#dc2626" stroke="#0f172a" stroke-width="2.6" stroke-linejoin="round"/><ellipse cx="25" cy="38" rx="3.5" ry="6" transform="rotate(-15 25 38)" fill="#fca5a5" opacity="0.7"/></svg>`,
  slowaura: `<svg class="upg-svg-icon" viewBox="0 0 64 64"><circle cx="32" cy="32" r="21" fill="#0ea5e9" opacity="0.32" stroke="#38bdf8" stroke-width="2.8"/><circle cx="32" cy="32" r="13" fill="none" stroke="#bae6fd" stroke-width="2.8" stroke-dasharray="6 4"/><circle cx="32" cy="32" r="5" fill="#e0f2fe" stroke="#0f172a" stroke-width="2"/></svg>`,
  freeze: `<svg class="upg-svg-icon" viewBox="0 0 64 64"><path d="M32 8V56M11 20L53 44M53 20L11 44" stroke="#7dd3fc" stroke-width="4.5" stroke-linecap="round"/><path d="M26 14L32 20L38 14M26 50L32 44L38 50M14 27L20 24L18 17M46 47L44 40L50 37" fill="none" stroke="#e0f2fe" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  xpboost: `<svg class="upg-svg-icon" viewBox="0 0 64 64"><polygon points="32,8 38,24 55,25 42,36 46,53 32,44 18,53 22,36 9,25 26,24" fill="#fde047" stroke="#0f172a" stroke-width="2.6" stroke-linejoin="round"/><circle cx="32" cy="32" r="5" fill="#ffffff" opacity="0.7"/></svg>`,
  crit: `<svg class="upg-svg-icon" viewBox="0 0 64 64"><circle cx="32" cy="32" r="20" fill="#fb7185" stroke="#0f172a" stroke-width="2.6"/><circle cx="32" cy="32" r="12" fill="#ffffff" stroke="#0f172a" stroke-width="2.2"/><circle cx="32" cy="32" r="5" fill="#e11d48"/><path d="M32 6V14M32 50V58M6 32H14M50 32H58" stroke="#0f172a" stroke-width="2.8" stroke-linecap="round"/></svg>`,
  piercing: `<svg class="upg-svg-icon" viewBox="0 0 64 64"><path d="M32 8V56M20 14C20 24 25 28 32 28C39 28 44 24 44 14" fill="none" stroke="#38bdf8" stroke-width="4.5" stroke-linecap="round"/><polygon points="32,4 26,15 38,15" fill="#fde047" stroke="#0f172a" stroke-width="2.2"/><polygon points="20,8 15,17 25,17" fill="#7dd3fc" stroke="#0f172a" stroke-width="2"/><polygon points="44,8 39,17 49,17" fill="#7dd3fc" stroke="#0f172a" stroke-width="2"/></svg>`,
  explosion: `<svg class="upg-svg-icon" viewBox="0 0 64 64"><polygon points="32,6 39,20 54,14 46,28 58,36 44,42 48,56 34,47 22,56 24,42 10,38 20,27 14,13 28,20" fill="#fb923c" stroke="#0f172a" stroke-width="2.5" stroke-linejoin="round"/><polygon points="32,16 36,26 46,24 39,33 44,42 33,38 24,43 27,33 19,27 28,25" fill="#fef08a"/></svg>`,
  homing: `<svg class="upg-svg-icon" viewBox="0 0 64 64"><path d="M14 48C14 26 26 14 48 14C34 22 28 30 28 48Z" fill="#2dd4bf" stroke="#0f172a" stroke-width="2.6" stroke-linejoin="round"/><circle cx="48" cy="14" r="5" fill="#fde047" stroke="#0f172a" stroke-width="2"/></svg>`,
  burst: `<svg class="upg-svg-icon" viewBox="0 0 64 64"><polygon points="32,6 37,24 56,22 41,34 52,50 34,41 22,55 24,37 8,32 23,24" fill="#facc15" stroke="#0f172a" stroke-width="2.6" stroke-linejoin="round"/><circle cx="32" cy="31" r="7" fill="#ffffff" opacity="0.8"/></svg>`,
  chain: `<svg class="upg-svg-icon" viewBox="0 0 64 64"><polyline points="12,18 28,28 20,38 40,42 52,54" fill="none" stroke="#38bdf8" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><polyline points="12,18 28,28 20,38 40,42 52,54" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="12" cy="18" r="5" fill="#fde047" stroke="#0f172a" stroke-width="2"/><circle cx="52" cy="54" r="5" fill="#fde047" stroke="#0f172a" stroke-width="2"/></svg>`,
  split: `<svg class="upg-svg-icon" viewBox="0 0 64 64"><path d="M12 32H28L46 14M28 32L50 32M28 32L46 50" fill="none" stroke="#34d399" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="48" cy="14" r="5.5" fill="#fde047" stroke="#0f172a" stroke-width="2.2"/><circle cx="52" cy="32" r="5.5" fill="#fde047" stroke="#0f172a" stroke-width="2.2"/><circle cx="48" cy="50" r="5.5" fill="#fde047" stroke="#0f172a" stroke-width="2.2"/></svg>`,
};

const Upgrades = (() => {
  let levels = {};

  function getIcon(id) {
    return UPGRADE_ICONS[id] || UPGRADE_ICONS.burst;
  }

  function reset() {
    UPGRADE_DEFS.forEach(d => levels[d.id] = 0);
  }

  function pick3() {
    const avail = UPGRADE_DEFS.filter(d => {
      if (levels[d.id] >= d.maxLevel) return false;
      if (d.requires) {
        for (const [reqId, reqLv] of Object.entries(d.requires)) {
          if ((levels[reqId] || 0) < reqLv) return false;
        }
      }
      return true;
    });
    return [...avail].sort(() => Math.random() - 0.5).slice(0, Math.min(3, avail.length));
  }

  function apply(id, player) {
    levels[id]++;
    const def = UPGRADE_DEFS.find(d => d.id === id);
    def.apply(player, levels[id]);
  }

  function lvOf(id) { return levels[id] || 0; }

  function showCards(opts, onSelect) {
    const el = document.getElementById('upgrade-cards');
    el.innerHTML = '';
    opts.forEach(def => {
      const lv = levels[def.id];
      const tierNames = ['', '基礎', '進階', '精英'];
      const tierName = tierNames[def.tier || 1];
      const card = document.createElement('div');
      card.className = `upgrade-card tier-card-${def.tier || 1}`;
      card.style.background = def.bg;

      // Build requires hint
      let reqHtml = '';
      if (def.requires) {
        const parts = Object.entries(def.requires).map(([id, reqLv]) => {
          const d2 = UPGRADE_DEFS.find(x => x.id === id);
          return `${d2 ? d2.name : id} Lv.${reqLv}`;
        });
        reqHtml = `<div class="uc-req">前置：${parts.join('、')}</div>`;
      }

      card.innerHTML = `
        <div class="uc-tier tier-${def.tier||1}">${tierName}</div>
        <div class="uc-emoji">${getIcon(def.id)}</div>
        <div class="uc-name">${def.name}</div>
        <div class="uc-level">${'●'.repeat(lv+1)}${'○'.repeat(Math.max(0, def.maxLevel-lv-1))}</div>
        <div class="uc-desc">${def.desc(lv+1)}</div>
        ${reqHtml}
      `;
      card.addEventListener('click', () => onSelect(def.id));
      el.appendChild(card);
    });
  }

  return { reset, pick3, apply, lvOf, showCards, getIcon };
})();
