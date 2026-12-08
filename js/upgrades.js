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

const Upgrades = (() => {
  let levels = {};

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
          return `${d2 ? d2.emoji : id}×${reqLv}`;
        });
        reqHtml = `<div class="uc-req">🔓 ${parts.join(' ')}</div>`;
      }

      card.innerHTML = `
        <div class="uc-tier tier-${def.tier||1}">${tierName}</div>
        <div class="uc-emoji">${def.emoji}</div>
        <div class="uc-name">${def.name}</div>
        <div class="uc-level">${'●'.repeat(lv+1)}${'○'.repeat(Math.max(0, def.maxLevel-lv-1))}</div>
        <div class="uc-desc">${def.desc(lv+1)}</div>
        ${reqHtml}
      `;
      card.addEventListener('click', () => onSelect(def.id));
      el.appendChild(card);
    });
  }

  return { reset, pick3, apply, lvOf, showCards };
})();
