/* ════════════════════════════════════════════
   sprites.js — 圖片資源預載入 (WebP 雙向與單張素材)
   ════════════════════════════════════════════ */

const Sprites = (() => {
  const _imgs = {};

  // 有 4 方向的角色清單（key base name）
  const _DIR_KEYS = [
    'player_fish', 'player_tropical', 'player_dolphin', 'player_seal',
    'player_shark', 'player_whale', 'player_pliosaur', 'player_dragon',
    'enemy_slime', 'enemy_bat', 'enemy_crab', 'enemy_squid',
    'enemy_boss_type', 'enemy_lobster', 'enemy_snake',
    'boss_crocodile', 'boss_squid_big', 'boss_crab', 'boss_deep_croc',
    'boss_octopus_king', 'boss_shark', 'boss_final',
  ];

  // 4 方向對應的圖片 key (base_dir)
  // enemy_boss_type 特殊：圖檔前綴是 enemy_boss
  const _DIR_FILE_PREFIX = {
    'enemy_boss_type': 'enemy_boss',
  };

  // 實際素材只有正面與左向；上方共用正面，右向由左圖水平翻轉。
  const _FILE_DIRS = ['down', 'left'];

  // 無方向圖片（道具、寶石、海床裝飾等）
  const _SINGLE_FILES = {
    item_heart:        'assets/images/item_heart.webp',
    item_bomb:         'assets/images/item_bomb.webp',
    item_magnet:       'assets/images/item_magnet.webp',
    item_shield:       'assets/images/item_shield.webp',
    item_lightning:    'assets/images/item_lightning.webp',
    gem_common:        'assets/images/gem_common.webp',
    gem_rare:          'assets/images/gem_rare.webp',
    gem_legendary:     'assets/images/gem_legendary.webp',
    decor_seaweed:     'assets/images/decor_seaweed.webp',
    decor_coral:       'assets/images/decor_coral.webp',
    decor_coral_purple:'assets/images/decor_coral_purple.webp',
    decor_anemone:     'assets/images/decor_anemone.webp',
    decor_shell:       'assets/images/decor_shell.webp',
    decor_starfish:    'assets/images/decor_starfish.webp',
    decor_treasure:    'assets/images/decor_treasure.webp',
  };

  function load() {
    // 只載入實際存在的方向，避免為 up/right 產生 404 請求。
    for (const base of _DIR_KEYS) {
      const filePrefix = _DIR_FILE_PREFIX[base] || base;
      for (const dir of _FILE_DIRS) {
        const key = `${base}_${dir}`;
        const img = new Image();
        img.src = `assets/images/${filePrefix}_${dir}.webp`;
        img.onerror = () => {
          const fallback = `assets/images/${filePrefix}_down.webp`;
          if (img.src !== fallback) img.src = fallback;
        };
        _imgs[key] = img;
      }
      _imgs[`${base}_up`] = _imgs[`${base}_down`];
      _imgs[`${base}_right`] = _imgs[`${base}_left`];
      // 也保留 base key → 指向 down 方向（向下相容舊程式碼）
      _imgs[base] = _imgs[`${base}_down`];
    }

    // 載入單張圖
    Object.entries(_SINGLE_FILES).forEach(([key, src]) => {
      const img = new Image();
      img.src = src;
      _imgs[key] = img;
    });
  }

  // 這些圖在畫面上只有幾十～兩百多像素，原圖卻是 512px。
  // 每幀把 512px 縮到很小非常吃效能，所以載入後先縮好一份快取起來。
  const _SCALED_SIZE = [['gem_', 96], ['item_', 128], ['enemy_', 160], ['decor_', 256]];
  const _scaled = new WeakMap();

  function _scaledTarget(key) {
    for (const [prefix, size] of _SCALED_SIZE) if (key.startsWith(prefix)) return size;
    return 0;
  }

  function _downscale(img, size) {
    let src = img, w = img.naturalWidth, h = img.naturalHeight;
    const scale = size / Math.max(w, h);
    if (!(scale < 1)) return img;
    const tw = Math.max(1, Math.round(w * scale)), th = Math.max(1, Math.round(h * scale));
    const step = (nw, nh) => {
      const c = document.createElement('canvas');
      c.width = nw; c.height = nh;
      const g = c.getContext('2d');
      g.imageSmoothingEnabled = true;
      g.imageSmoothingQuality = 'high';
      g.drawImage(src, 0, 0, nw, nh);
      src = c; w = nw; h = nh;
    };
    // 分段減半縮小，畫質比一次縮到底好
    while (w / 2 >= tw && h / 2 >= th) step(Math.round(w / 2), Math.round(h / 2));
    if (w !== tw || h !== th) step(tw, th);
    return src;
  }

  function get(key) {
    const img = _imgs[key];
    if (!(img && img.complete && img.naturalWidth > 0)) return null;
    const size = _scaledTarget(key);
    if (!size) return img;
    let c = _scaled.get(img);
    if (!c) {
      try { c = _downscale(img, size); } catch (e) { c = img; }
      _scaled.set(img, c);
    }
    return c;
  }

  /**
   * 取得帶方向的圖片
   * right → 用 left 圖（呼叫端自行翻轉）
   * up    → 用 down 圖（背面暫用正面）
   * @param {string} base - e.g. 'player_fish'
   * @param {string} dir  - 'up'|'down'|'left'|'right'
   * @returns {{ img: HTMLImageElement|null, flipX: boolean }}
   */
  function getDir(base, dir) {
    if (dir === 'right') {
      const img = get(`${base}_left`) || get(`${base}_down`) || get(base);
      return { img, flipX: true };
    }
    if (dir === 'up') {
      const img = get(`${base}_up`) || get(`${base}_down`) || get(base);
      return { img, flipX: false };
    }
    // left / down
    const img = get(`${base}_${dir}`) || get(`${base}_down`) || get(base);
    return { img, flipX: false };
  }

  function draw(ctx, key, x, y, size, flipX) {
    const img = get(key);
    if (!img) return false;
    ctx.save();
    ctx.translate(x, y);
    if (flipX) ctx.scale(-1, 1);
    ctx.drawImage(img, -size / 2, -size / 2, size, size);
    ctx.restore();
    return true;
  }

  return { load, get, getDir, draw };
})();
