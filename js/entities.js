/* ════════════════════════════════════════════
   entities.js — Player, Enemy, Bullet, XPGem
   ════════════════════════════════════════════ */

class Player {
  constructor(x, y) {
    this.x = x; this.y = y;
    const P = Config.PLAYER;
    this.maxHp = P.maxHp; this.hp = P.maxHp;
    this.speed = P.speed; this.shootInterval = P.shootInterval;
    this.bulletSpeed = P.bulletSpeed; this.damage = P.damage;
    this.multiShot = 1; this.piercing = false;
    this.xpMagnetRadius = P.xpMagnetRadius; this.hpRegenRate = 0;
    this.hasExplosion = false; this.orbitCount = 0;
    this.orbitAngles = []; this.orbitHitCooldowns = new Map();
    this.homing = false; this.bulletSizeScale = 1;
    this.vampireChance = 0;
    this.slowRadius = 0; this.slowFactor = 1; this.auraDamage = 0;
    this.auraTickTimer = 0;
    this.hasBurst = false; this.burstTimer = 0;
    this.freezeDuration = 0;  // ❄️ 冰凍子彈：冰凍持續秒數（0=無）
    this.xpMultiplier = 1;    // 💫 XP倍增：XP 倍率
    this.critChance = 0;      // 🎯 爆擊：觸發機率（0~1）
    this.bossCritBuff = false; // ⚡ 大魔王答題暴擊爆發：true = 整場魔王戰保證暴擊
    this.chainLevel = 0;      // ⚡ 閃電鏈：命中後跳電等級（0=無，1~3=CD遞減）
    this.chainCdTimer = 0;    // ⚡ 閃電鏈冷卻計時器（ms）
    this.hasSplit = false;    // 🧬 分裂子彈：命中後分裂
    this.radius = P.radius;
    this.shootTimer = 0; this.invincibleTimer = 0;
    this.regenAccum = 0; this.flickerTimer = 0;
    this.facing = 1; // 1 = right, -1 = left
    this.direction = 'down'; // 四方向：'up' | 'down' | 'left' | 'right'
  }

  update(dt, vx, vy) {
    const len = Math.sqrt(vx*vx + vy*vy);
    if (len > 0) {
      this.x += (vx/len)*this.speed*dt;
      this.y += (vy/len)*this.speed*dt;
      if (vx > 0) this.facing = 1;
      else if (vx < 0) this.facing = -1;
      // 四方向追蹤：以主導軸決定方向
      if (Math.abs(vx) >= Math.abs(vy)) {
        this.direction = vx > 0 ? 'right' : 'left';
      } else {
        this.direction = vy > 0 ? 'down' : 'up';
      }
    }
    this.shootTimer = Math.max(0, this.shootTimer - dt*1000);
    this.chainCdTimer = Math.max(0, this.chainCdTimer - dt*1000);
    this.auraTickTimer = Math.max(0, this.auraTickTimer - dt*1000);
    this.invincibleTimer = Math.max(0, this.invincibleTimer - dt*1000);
    this.flickerTimer = Math.max(0, this.flickerTimer - dt*1000);
    if (this.hpRegenRate > 0) {
      this.regenAccum += this.hpRegenRate * dt;
      if (this.regenAccum >= 1) {
        this.hp = Math.min(this.maxHp, this.hp + Math.floor(this.regenAccum));
        this.regenAccum %= 1;
      }
    }
    const orbitSpeed = 1.8;
    this.orbitAngles = this.orbitAngles.map(a => (a + orbitSpeed*dt) % (Math.PI*2));
  }

  canShoot() { return this.shootTimer <= 0; }
  resetShootTimer() { this.shootTimer = this.shootInterval; }

  takeDamage(amount) {
    if (this.invincibleTimer > 0) return false;
    this.hp = Math.max(0, this.hp - amount);
    this.invincibleTimer = Config.PLAYER.invincibleTime; this.flickerTimer = Config.PLAYER.invincibleTime;
    return true;
  }

  isDead() { return this.hp <= 0; }

  isFlickering() {
    return this.flickerTimer > 0 && Math.floor(this.flickerTimer / 80) % 2 === 0;
  }
}

class Enemy {
  constructor(id, type, x, y, hpBonus) {
    this.id = id; this.type = type;
    const def = Config.ENEMY_TYPES[type];
    this.x = x; this.y = y;
    this.hp = def.hp + (hpBonus||0); this.maxHp = this.hp;
    this.baseSpeed = def.speed; this.speed = def.speed; this.radius = def.radius;
    this.emoji = def.emoji; this.name = def.name || type;
    this.spriteKey = def.spriteKey || null;
    this.xpDrop = def.xpDrop; this.damage = def.damage || 1;
    this.dead = false; this.flashTimer = 0;
    this.wobble = Math.random() * Math.PI * 2;
    this.frozenTimer = 0;
    this.freezeCount = 0;
    this.freezeImmuneTimer = 1.5; // 登場前 1.5 秒抗冰免疫，確保走進畫面 // ❄️ 冰凍倒數（秒）
    this.diagonalAngle = null; // 若設定則走固定方向（烏賊用）
    this.direction = 'down'; // 四方向圖片
  }

  update(dt, tx, ty) {
    this.flashTimer = Math.max(0, this.flashTimer - dt*1000);
    this.wobble += dt * 3;
    if (this.frozenTimer > 0) {
      this.frozenTimer = Math.max(0, this.frozenTimer - dt);
      if (this.frozenTimer <= 0) {
        this.freezeImmuneTimer = 3.0 + this.defIdx * 0.6 + this.freezeCount * 1.5;
      }
      return;
    }
    if (this.freezeImmuneTimer > 0) {
      this.freezeImmuneTimer = Math.max(0, this.freezeImmuneTimer - dt);
    }
    if (this.diagonalAngle !== null) {
      // 走固定對角線方向，不追玩家
      const mvx = Math.cos(this.diagonalAngle) * this.speed * dt;
      const mvy = Math.sin(this.diagonalAngle) * this.speed * dt;
      this.x += mvx;
      this.y += mvy;
      // 更新方向
      if (Math.abs(mvx) >= Math.abs(mvy)) {
        this.direction = mvx > 0 ? 'right' : 'left';
      } else {
        this.direction = mvy > 0 ? 'down' : 'up';
      }
    } else {
      const dx = tx - this.x, dy = ty - this.y;
      const dist = Math.sqrt(dx*dx + dy*dy);
      if (dist > 0) {
        this.x += (dx/dist)*this.speed*dt;
        this.y += (dy/dist)*this.speed*dt;
        // 更新方向（以主導軸決定）
        if (Math.abs(dx) >= Math.abs(dy)) {
          this.direction = dx > 0 ? 'right' : 'left';
        } else {
          this.direction = dy > 0 ? 'down' : 'up';
        }
      }
    }
  }

  takeDamage(amount) {
    this.hp -= amount; this.flashTimer = 100;
    if (this.hp <= 0) this.dead = true;
  }
}

class Bullet {
  constructor(x, y, vx, vy, damage, piercing, sizeScale, homing) {
    this.x = x; this.y = y; this.vx = vx; this.vy = vy;
    this.damage = damage; this.piercing = piercing;
    this.radius = Config.BULLET.radius * (sizeScale || 1); this.dead = false;
    this.homing = !!homing;
    this.hitEnemies = new Set(); this.trail = [];
  }

  update(dt) {
    this.trail.unshift({x: this.x, y: this.y});
    if (this.trail.length > Config.BULLET.trailLength) this.trail.pop();
    this.x += this.vx * dt; this.y += this.vy * dt;
  }
}

// ── 掉落道具 ──────────────────────────────────
// type: 'magnet' | 'bomb' | 'heart'
class Item {
  constructor(x, y, type) {
    this.x = x; this.y = y; this.type = type;
    this.radius    = Config.ITEMS.radius;
    this.age       = 0;
    this.collected = false;
    // 道具永久留在場上，不會自動消失
  }
  update(dt) {
    this.age += dt; // 僅累計年齡（用於動畫脈衝），不做消失判斷
  }
}

// ── 大魔王實體 ─────────────────────────────────
// movement: 'direct' | 'wandering' | 'random'
class Boss {
  constructor(id, defIdx, x, y) {
    this.id = id; this.defIdx = defIdx;
    const def = Config.BOSS_DEFS[defIdx];
    this.x = x; this.y = y;
    this.hp = def.hp; this.maxHp = def.hp;
    this.baseSpeed = def.speed; this.speed = def.speed;
    this.radius = def.radius;
    this.emoji = def.emoji; this.name = def.name;
    this.spriteKey = def.spriteKey || null;
    this.movement = def.movement;
    this.xpDrop = def.xpDrop; this.damage = def.damage || 2;
    this.dead = false; this.flashTimer = 0;
    this.wobble = Math.random() * Math.PI * 2;
    this.frozenTimer = 0;
    this.freezeCount = 0;
    this.freezeImmuneTimer = 1.5; // 登場前 1.5 秒抗冰免疫，確保走進畫面
    this.wanderAngle = Math.random() * Math.PI * 2;
    this.wanderTimer = 0;
    this.type = 'megaboss';
    this.isBoss = true;
    this.shootTimer = 1.0; // 登場後 1 秒開始射擊
    this.spiralAngle = 0;  // 螺旋形射擊旋轉角（海底大魔王）
    this.enraged = false;  // 血量低於 50% 進入狂暴階段
    this.summonTimer = 5;  // 召喚小怪冷卻
    this.direction = 'down'; // 四方向圖片
  }

  update(dt, tx, ty, W, H) {
    this.flashTimer = Math.max(0, this.flashTimer - dt * 1000);
    this.wobble += dt * 1.5;
    if (this.frozenTimer > 0) {
      this.frozenTimer = Math.max(0, this.frozenTimer - dt);
      if (this.frozenTimer <= 0) {
        this.freezeImmuneTimer = 3.0 + this.defIdx * 0.6 + this.freezeCount * 1.5;
      }
      return;
    }
    if (this.freezeImmuneTimer > 0) {
      this.freezeImmuneTimer = Math.max(0, this.freezeImmuneTimer - dt);
    }
    if (this.movement === 'direct') {
      const dx = tx - this.x, dy = ty - this.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist > 0) {
        this.x += (dx / dist) * this.speed * dt;
        this.y += (dy / dist) * this.speed * dt;
        if (Math.abs(dx) >= Math.abs(dy)) {
          this.direction = dx > 0 ? 'right' : 'left';
        } else {
          this.direction = dy > 0 ? 'down' : 'up';
        }
      }
    } else if (this.movement === 'wandering') {
      // 完全隨機漂移，不追玩家
      this.wanderTimer -= dt;
      if (this.wanderTimer <= 0) {
        this.wanderTimer = 2.0 + Math.random() * 2.5;
        this.wanderAngle = Math.random() * Math.PI * 2;
      }
      this.x += Math.cos(this.wanderAngle) * this.speed * dt;
      this.y += Math.sin(this.wanderAngle) * this.speed * dt;
      // 碰邊反彈，讓章魚不會跑出畫面
      if (this.x < this.radius || this.x > W - this.radius) {
        this.wanderAngle = Math.PI - this.wanderAngle;
        this.x = Math.max(this.radius, Math.min(W - this.radius, this.x));
      }
      if (this.y < this.radius || this.y > H - this.radius) {
        this.wanderAngle = -this.wanderAngle;
        this.y = Math.max(this.radius, Math.min(H - this.radius, this.y));
      }
    } else if (this.movement === 'random') {
      this.wanderTimer -= dt;
      if (this.wanderTimer <= 0) {
        this.wanderTimer = 0.6 + Math.random() * 1.2;
        this.wanderAngle = Math.random() * Math.PI * 2;
      }
      this.x += Math.cos(this.wanderAngle) * this.speed * dt;
      this.y += Math.sin(this.wanderAngle) * this.speed * dt;
      this.x = Math.max(this.radius, Math.min(W - this.radius, this.x));
      this.y = Math.max(this.radius, Math.min(H - this.radius, this.y));
    }
  }

  takeDamage(amount) {
    this.hp = Math.max(0, this.hp - amount);
    this.flashTimer = 120;
    if (this.hp <= 0) this.dead = true;
  }
}

class XPGem {
  constructor(x, y, value) {
    this.x = x; this.y = y; this.value = value;
    this.radius = Config.XP_GEM.radius; this.collected = false;
    this.age = Math.random() * Math.PI * 2;
    this.vy = -60; // initial pop-up velocity
    this.grounded = false;
  }

  update(dt, px, py, magnetRadius) {
    this.age += dt;
    if (!this.grounded) {
      this.vy += 180 * dt; this.y += this.vy * dt;
      if (this.vy >= 0) this.grounded = true;
    }
    if (this.grounded) {
      const dx = px - this.x, dy = py - this.y;
      const dist = Math.sqrt(dx*dx + dy*dy);
      if (dist < magnetRadius && dist > 0) {
        const spd = Config.XP_GEM.pullSpeed;
        this.x += (dx/dist)*spd*dt; this.y += (dy/dist)*spd*dt;
      }
      if (dist < this.radius + Config.PLAYER.radius) this.collected = true;
    }
  }
}
