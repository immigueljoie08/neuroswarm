// src/game/GameEngine.js
import { dist } from "../utils/physics";
import { boidsStep, mkEnemy } from "../utils/boids";
import { getItem } from "../utils/gameItems";

const W = 900, H = 600;
const PLAYER_RADIUS = 12, ENEMY_RADIUS = 8, BULLET_RADIUS = 4, COIN_RADIUS = 7;
const BASE_ENEMY_COUNT = 30;

export function buildInitialState(wave, loadout) {
  const gunItem     = getItem(loadout.gun)    || getItem("basic");
  const shieldItem  = getItem(loadout.shield) || getItem("none");
  const engineItem  = getItem(loadout.engine) || getItem("none");

  const extraLives  = shieldItem.stats?.extraLives || 0;
  const speedBonus  = engineItem.stats?.speedBonus || 0;
  const trailLength = engineItem.stats?.trailLength || 16;
  const count       = BASE_ENEMY_COUNT + (wave - 1) * 8;

  return {
    player: { x: W / 2, y: H / 2, vx: 0, vy: 0, angle: 0, invincible: 0, trail: [] },
    bullets: [],
    particles: [],
    coins: [],
    enemies: Array.from({ length: count }, (_, i) => mkEnemy(i, W, H)),
    stars: Array.from({ length: 120 }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      r: Math.random() * 1.5 + 0.3,
      blink: Math.random() * Math.PI * 2,
      speed: Math.random() * 0.03 + 0.005,
    })),
    score: 0,
    sessionCoins: 0,
    lives: 3 + extraLives,
    wave,
    shootCooldown: 0,
    playerMoveHistory: [],
    frameCount: 0,
    loadout,
    gunStats:    gunItem.stats,
    shieldStats: shieldItem.stats,
    engineStats: { speedBonus, trailLength },
    deflectReady: shieldItem.stats?.deflect || false,
  };
}

export function stepGame(s, keys) {
  s.frameCount++;
  const p = s.player;

  // ── Player movement — smooth 360° drift with momentum ─────────────────
  let dx = 0, dy = 0;
  if (keys["ArrowLeft"] || keys["a"]) dx -= 1;
  if (keys["ArrowRight"]|| keys["d"]) dx += 1;
  if (keys["ArrowUp"]   || keys["w"]) dy -= 1;
  if (keys["ArrowDown"] || keys["s"]) dy += 1;

  const hasInput = dx !== 0 || dy !== 0;

  // Normalize diagonal input so diagonal isn't faster
  if (hasInput) {
    const m = Math.hypot(dx, dy);
    dx /= m; dy /= m;
  }

  const topSpeed   = 4.8 * (1 + (s.engineStats?.speedBonus || 0));
  const accel      = 0.32;   // how quickly thrust builds
  const friction   = 0.88;   // drift decay when no input (feels floaty/arcade)
  const brakeFric  = 0.80;   // slightly faster stop when actively opposing

  if (hasInput) {
    // Detect if player is actively braking (input opposes current velocity)
    const dot = dx * p.vx + dy * p.vy;
    const fric = dot < -0.5 ? brakeFric : friction;
    p.vx = p.vx * fric + dx * accel * topSpeed;
    p.vy = p.vy * fric + dy * accel * topSpeed;
  } else {
    // Pure drift — no input, momentum bleeds off
    p.vx *= friction;
    p.vy *= friction;
  }

  // Hard speed cap
  const spd = Math.hypot(p.vx, p.vy);
  if (spd > topSpeed) {
    p.vx = (p.vx / spd) * topSpeed;
    p.vy = (p.vy / spd) * topSpeed;
  }

  // Stop micro-drift below threshold
  if (spd < 0.04) { p.vx = 0; p.vy = 0; }

  p.x = Math.max(PLAYER_RADIUS, Math.min(W - PLAYER_RADIUS, p.x + p.vx));
  p.y = Math.max(PLAYER_RADIUS, Math.min(H - PLAYER_RADIUS, p.y + p.vy));

  // Ship faces direction of velocity (smooth rotation)
  if (spd > 0.3) {
    const targetAngle = Math.atan2(p.vy, p.vx);
    // Shortest-path angle lerp
    let diff = targetAngle - p.angle;
    while (diff >  Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    p.angle += diff * 0.18;
  }

  p.trail.push({ x: p.x, y: p.y });
  const maxTrail = s.engineStats?.trailLength || 16;
  if (p.trail.length > maxTrail) p.trail.shift();
  if (p.invincible > 0) p.invincible--;

  s.playerMoveHistory.push({ vx: p.vx, vy: p.vy });
  if (s.playerMoveHistory.length > 30) s.playerMoveHistory.shift();

  // ── Shooting ───────────────────────────────────────────────────────────
  const gun = s.gunStats || { fireRate: 10, bulletSpeed: 9, bulletSize: 4, damage: 1, spread: 0 };
  if (s.shootCooldown > 0) s.shootCooldown--;
  if ((keys[" "] || keys["z"]) && s.shootCooldown === 0) {
    s.shootCooldown = gun.fireRate;
    const gunItem = getItem(s.loadout.gun) || {};
    const bColor  = gunItem.color || "#ffe040";
    const angles  = gun.spread > 0
      ? [-1, -0.5, 0, 0.5, 1].map((off) => p.angle + off * 0.25)
      : [p.angle];
    angles.forEach((a) => {
      const ax = Math.cos(a), ay = Math.sin(a);
      s.bullets.push({
        x: p.x + ax * 16, y: p.y + ay * 16,
        vx: ax * gun.bulletSpeed, vy: ay * gun.bulletSpeed,
        life: gun.pierce ? 120 : 60,
        size: gun.bulletSize || 4,
        pierce: gun.pierce || false,
        damage: gun.damage || 1,
        color: bColor,
      });
    });
    burst(s.particles, p.x, p.y, "rgba(0,220,255,0.6)", 4, 2);
    return { sfx: "shoot" };
  }

  // ── Bullets ────────────────────────────────────────────────────────────
  s.bullets.forEach((b) => { b.x += b.vx; b.y += b.vy; b.life--; });
  s.bullets = s.bullets.filter((b) => b.life > 0 && b.x > 0 && b.x < W && b.y > 0 && b.y < H);

  // ── Boids AI ───────────────────────────────────────────────────────────
  boidsStep(s.enemies, p, s.playerMoveHistory);

  // ── Bullet-Enemy collision ─────────────────────────────────────────────
  const sfxQueue = [];
  s.bullets.forEach((b) => {
    s.enemies.forEach((e) => {
      if (!e.alive || b.life <= 0) return;
      if (dist(b, e) < ENEMY_RADIUS + (b.size || BULLET_RADIUS)) {
        e.alive = false;
        if (!b.pierce) b.life = 0;
        burst(s.particles, e.x, e.y, e.heat > 0.5 ? "rgba(255,80,80,1)" : "rgba(0,255,200,1)", 22, 5);
        s.score += 10 + Math.floor(e.heat * 20);
        // Spawn coin ~40% chance
        if (Math.random() < 0.4) {
          s.coins.push({ x: e.x, y: e.y, alive: true, id: Date.now() + Math.random(), spin: 0 });
        }
        sfxQueue.push("hit");
      }
    });
  });

  // ── Coin collection ────────────────────────────────────────────────────
  s.coins.forEach((c) => {
    if (!c.alive) return;
    if (dist(p, c) < PLAYER_RADIUS + COIN_RADIUS + 8) {
      c.alive = false;
      s.sessionCoins = (s.sessionCoins || 0) + 1;
      burst(s.particles, c.x, c.y, "rgba(255,220,0,1)", 10, 3);
      sfxQueue.push("coin");
    }
  });
  s.coins = s.coins.filter((c) => c.alive);

  // ── Player-Enemy collision ─────────────────────────────────────────────
  if (p.invincible === 0) {
    s.enemies.forEach((e) => {
      if (!e.alive) return;
      if (dist(p, e) < PLAYER_RADIUS + ENEMY_RADIUS - 4) {
        e.alive = false;
        burst(s.particles, p.x, p.y, "rgba(255,60,60,1)", 30, 6);
        s.lives--;
        p.invincible = 120 + (s.shieldStats?.invincibilityBonus || 0);
        sfxQueue.push("hit");
      }
    });
  }

  // ── Particles ─────────────────────────────────────────────────────────
  s.particles.forEach((pt) => {
    pt.x += pt.vx; pt.y += pt.vy;
    pt.vx *= 0.92; pt.vy *= 0.92;
    pt.life -= pt.decay;
  });
  s.particles = s.particles.filter((pt) => pt.life > 0);

  return { sfx: sfxQueue[0] || null };
}

function burst(particles, x, y, color, n = 18, speed = 4) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, sp = Math.random() * speed + 1;
    particles.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
      life: 1, decay: 0.025 + Math.random() * 0.03,
      r: Math.random() * 3 + 1, color,
    });
  }
}
