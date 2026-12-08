/* ════════════════════════════════════════════
   config.js — 遊戲常數設定
   ════════════════════════════════════════════ */

const Config = (() => {
  const PLAYER = {
    radius: 28, maxHp: 8, speed: 160,
    shootInterval: 1200, bulletSpeed: 380, damage: 1,
    xpMagnetRadius: 80, hpRegenRate: 0, emoji: '🐟',
    invincibleTime: 650,
  };
  const ENEMY_TYPES = {
    slime:   { emoji: '🦐', name: '小蝦兵',   radius: 19, hp: 1, speed: 55,  xpDrop: 1, scoreDrop: 10, weight: 55, damage: 1, spriteKey: 'enemy_slime'    },
    bat:     { emoji: '🐡', name: '河豚',     radius: 21, hp: 1, speed: 110, xpDrop: 1, scoreDrop: 15, weight: 28, damage: 1, spriteKey: 'enemy_bat'      },
    crab:    { emoji: '🦀', name: '螃蟹',     radius: 18, hp: 2, speed: 48,  xpDrop: 3, scoreDrop: 25, weight: 22, damage: 1, spriteKey: 'enemy_crab'     },
    squid:   { emoji: '🦑', name: '烏賊',     radius: 18, hp: 1, speed: 92,  xpDrop: 1, scoreDrop: 20, weight: 22, damage: 2, spriteKey: 'enemy_squid'    },
    boss:    { emoji: '🐙', name: '大章魚',   radius: 29, hp: 3, speed: 38,  xpDrop: 3, scoreDrop: 50, weight: 10, damage: 2, spriteKey: 'enemy_boss_type'},
    // ── 後期怪物（依玩家等級解鎖）──────────────────────────────────────────
    lobster: { emoji: '🦞', name: '龍蝦武士', radius: 20, hp: 3, speed: 65,  xpDrop: 3, scoreDrop: 35, weight: 18, damage: 2, spriteKey: 'enemy_lobster',  minLevel: 10 },
    snake:   { emoji: '🐍', name: '海蛇',     radius: 17, hp: 1, speed: 155, xpDrop: 1, scoreDrop: 20, weight: 20, damage: 3, spriteKey: 'enemy_snake',    minLevel: 15 },
  };
  // Lv1-20 原始值，Lv21-50 採用平滑增量成長（確保後期挑戰性）
  const XP_TABLE = [
    6,10,14,18,24,30,38,48,59,72,86,102,120,139,162,186,213,243,278,317, // Lv1-20
    359,404,452,504,560,620,685,755,831,913, // Lv21-30 (增量約 42~82)
    1002,1098,1202,1314,1435,1565,1705,1856,2018,2192, // Lv31-40 (增量約 89~174)
    2379,2580,2796,3028,3277,3544,3830,4136,4463,4812, // Lv41-50 (增量約 187~349)
  ];
  const BULLET = { radius: 7, color: '#00BFFF', trailLength: 3 };
  // XP 寶石顏色：依寶石數值分級（值 → 顏色）
  const XP_GEM = {
    radius: 8, pullSpeed: 240,
    gemColors: {
      1:  '#00FF88',  // 綠色：普通怪物
      3:  '#BB44FF',  // 紫色：螃蟹 / 龍蝦 / 大章魚
      10: 'diamond',  // 鑽石：大魔王
    },
    gemGlow: {
      1:  '0,255,136',
      3:  '187,68,255',
      10: '200,240,255',
    },
  };
  const DIFFICULTY = {
    interval: 60, spawnMultiplier: 0.88,
    baseSpawnInterval: 1400, minSpawnInterval: 200,
    maxEnemies: 80,
  };
  const ORBIT = { radius: 80, orbRadius: 11, color: '#ffa502', hitCooldown: 600 };
  const EXPLOSION = { radius: 90, damage: 1 };
  const ITEMS = {
    dropChance: 0.02,
    bossDropChance: 0.03,
    healAmount: 2,
    radius: 16,
  };
  const STORAGE_KEY = 'kk_survivor_v1';

  // ── 大魔王定義（含射擊模式）─────────────────────────────
  // shootCooldown: 射擊間隔(秒)  shootPattern: 射擊模式
  // single=單發 | fan3=3顆扇形 | sideways=左右橫向 | homing=追蹤
  // ring8=360°8顆 | double=2快速 | spiral5=5螺旋
  const BOSS_DEFS = [
    { level: 5,  emoji: '🐊', name: '鱷魚船長',   hp: 30,  speed: 48,  radius: 34, movement: 'direct', xpDrop: 40,  damage: 2, shootCooldown: 3,   shootPattern: 'single',   spriteKey: 'boss_crocodile'    },
    { level: 10, emoji: '🦑', name: '大烏賊',     hp: 83,  speed: 60,  radius: 34, movement: 'direct', xpDrop: 60,  damage: 2, shootCooldown: 3.5, shootPattern: 'fan3',     spriteKey: 'boss_squid_big'    },
    { level: 15, emoji: '🦀', name: '巨蟹將軍',   hp: 120, speed: 52,  radius: 34, movement: 'direct', xpDrop: 80,  damage: 2, shootCooldown: 4.5, shootPattern: 'sideways', spriteKey: 'boss_crab'         },
    { level: 20, emoji: '🐊', name: '深海鱷魚王', hp: 165, speed: 65,  radius: 34, movement: 'direct', xpDrop: 100, damage: 3, shootCooldown: 2.5, shootPattern: 'homing',   spriteKey: 'boss_deep_croc'    },
    { level: 25, emoji: '🐙', name: '章魚大王',   hp: 225, speed: 58,  radius: 34, movement: 'direct', xpDrop: 120, damage: 3, shootCooldown: 5,   shootPattern: 'ring8',    spriteKey: 'boss_octopus_king' },
    { level: 30, emoji: '🦈', name: '鯊魚霸主',   hp: 300, speed: 70,  radius: 34, movement: 'direct', xpDrop: 160, damage: 3, shootCooldown: 1.8, shootPattern: 'double',   spriteKey: 'boss_shark'        },
    { level: 35, emoji: '👾', name: '海底大魔王', hp: 390, speed: 62,  radius: 34, movement: 'direct', xpDrop: 200, damage: 4, shootCooldown: 2.5, shootPattern: 'spiral5',  spriteKey: 'boss_final'        },
  ];

  return { PLAYER, ENEMY_TYPES, XP_TABLE, BULLET, XP_GEM, DIFFICULTY, ORBIT, EXPLOSION, ITEMS, STORAGE_KEY, BOSS_DEFS };
})();
