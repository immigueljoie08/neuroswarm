// src/game/Renderer.js
import { lerp } from "../utils/physics";
import { getItem } from "../utils/gameItems";

const W = 900, H = 600;
const PLAYER_RADIUS = 12, ENEMY_RADIUS = 8, BULLET_RADIUS = 4, COIN_RADIUS = 7;

export function drawFrame(ctx, s) {
  // Background
  ctx.fillStyle = "#03040a";
  ctx.fillRect(0, 0, W, H);

  // Grid
  ctx.strokeStyle = "rgba(0,255,200,0.04)";
  ctx.lineWidth = 1;
  for (let x = 0; x < W; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
  for (let y = 0; y < H; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

  // Stars
  s.stars.forEach((st) => {
    st.blink += st.speed;
    const a = 0.3 + 0.7 * Math.abs(Math.sin(st.blink));
    ctx.fillStyle = `rgba(180,220,255,${a})`;
    ctx.beginPath(); ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2); ctx.fill();
  });

  // Particles
  ctx.save();
  s.particles.forEach((p) => {
    ctx.globalAlpha = p.life * 0.9;
    ctx.fillStyle   = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r * p.life, 0, Math.PI * 2); ctx.fill();
  });
  ctx.globalAlpha = 1;
  ctx.restore();

  // Coins
  s.coins.forEach((c) => {
    if (!c.alive) return;
    c.spin = (c.spin || 0) + 0.08;
    const pulse = 0.8 + 0.2 * Math.sin(c.spin * 2);
    const cg = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, COIN_RADIUS * 2.5 * pulse);
    cg.addColorStop(0, "rgba(255,220,0,0.8)");
    cg.addColorStop(1, "rgba(255,140,0,0)");
    ctx.fillStyle = cg;
    ctx.beginPath(); ctx.arc(c.x, c.y, COIN_RADIUS * 2.5 * pulse, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffd700";
    ctx.beginPath();
    ctx.ellipse(c.x, c.y, COIN_RADIUS * Math.abs(Math.cos(c.spin)), COIN_RADIUS, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,200,0.7)";
    ctx.font = "bold 8px monospace";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("¢", c.x, c.y);
    ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
  });

  // Enemies
  s.enemies.forEach((e) => {
    if (!e.alive) return;
    const hot = e.heat;
    const r   = `rgba(${Math.floor(lerp(0, 255, hot))},${Math.floor(lerp(220, 30, hot))},${Math.floor(lerp(255, 20, hot))},`;
    // trail
    e.trail.forEach((t, i) => {
      ctx.fillStyle = r + (i / e.trail.length) * 0.35 + ")";
      ctx.beginPath(); ctx.arc(t.x, t.y, ENEMY_RADIUS * 0.5 * (i / e.trail.length), 0, Math.PI * 2); ctx.fill();
    });
    // glow
    const g = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, ENEMY_RADIUS * 2.5);
    g.addColorStop(0, r + "0.8)"); g.addColorStop(1, r + "0)");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(e.x, e.y, ENEMY_RADIUS * 2.5, 0, Math.PI * 2); ctx.fill();
    // core
    ctx.fillStyle = r + "1)";
    ctx.beginPath(); ctx.arc(e.x, e.y, ENEMY_RADIUS, 0, Math.PI * 2); ctx.fill();
    // eye
    ctx.fillStyle = "#fff";
    ctx.beginPath(); ctx.arc(e.x + e.vx * 1.5, e.y + e.vy * 1.5, 3, 0, Math.PI * 2); ctx.fill();
  });

  // Bullets
  s.bullets.forEach((b) => {
    const bg = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, BULLET_RADIUS * 3.5);
    bg.addColorStop(0, b.color || "rgba(255,230,80,1)");
    bg.addColorStop(1, "rgba(255,140,0,0)");
    ctx.fillStyle = bg;
    ctx.beginPath(); ctx.arc(b.x, b.y, BULLET_RADIUS * 3.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.beginPath(); ctx.arc(b.x, b.y, BULLET_RADIUS, 0, Math.PI * 2); ctx.fill();
  });

  // Player
  const p    = s.player;
  const skin = getItem(s.loadout.skin) || getItem("default");
  const inv  = p.invincible > 0;
  const trailLen = s.engineStats?.trailLength || 16;

  if (!inv || s.frameCount % 6 < 3) {
    // trail
    p.trail.forEach((t, i) => {
      const a = (i / p.trail.length) * 0.28;
      ctx.fillStyle = (skin.trailColor || "rgba(0,200,255,") + a + ")";
      ctx.beginPath(); ctx.arc(t.x, t.y, PLAYER_RADIUS * 0.45 * (i / p.trail.length), 0, Math.PI * 2); ctx.fill();
    });
    // glow
    const pg = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, PLAYER_RADIUS * 3);
    pg.addColorStop(0, skin.color + "99"); pg.addColorStop(1, skin.color + "00");
    ctx.fillStyle = pg;
    ctx.beginPath(); ctx.arc(p.x, p.y, PLAYER_RADIUS * 3, 0, Math.PI * 2); ctx.fill();
    // ship
    ctx.save();
    ctx.translate(p.x, p.y); ctx.rotate(p.angle);
    ctx.fillStyle    = skin.color;
    ctx.shadowColor  = skin.glow || skin.color;
    ctx.shadowBlur   = 18;
    ctx.beginPath();
    ctx.moveTo(PLAYER_RADIUS, 0);
    ctx.lineTo(-PLAYER_RADIUS * 0.7,  PLAYER_RADIUS * 0.6);
    ctx.lineTo(-PLAYER_RADIUS * 0.4,  0);
    ctx.lineTo(-PLAYER_RADIUS * 0.7, -PLAYER_RADIUS * 0.6);
    ctx.closePath(); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.restore();

    // shield ring
    if (s.loadout.shield !== "none") {
      const shieldItem = getItem(s.loadout.shield);
      ctx.strokeStyle = (shieldItem?.color || "#40aaff") + "66";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(p.x, p.y, PLAYER_RADIUS * 2.2, 0, Math.PI * 2); ctx.stroke();
    }
  }

  // HUD
  drawHUD(ctx, s, skin);
}

function drawHUD(ctx, s, skin) {
  ctx.font = "bold 12px 'Courier New', monospace";
  ctx.fillStyle = "#00ffcc";
  ctx.fillText(`SCORE  ${String(s.score).padStart(6, "0")}`, 16, 24);
  ctx.fillText(`WAVE   ${s.wave}`, 16, 42);
  ctx.fillText(`SWARM  ${s.enemies.filter((e) => e.alive).length}`, 16, 60);

  // Coin counter
  ctx.fillStyle = "#ffd700";
  ctx.fillText(`¢  ${s.sessionCoins || 0}`, 16, 80);

  // Lives (hearts / dots)
  for (let i = 0; i < s.lives; i++) {
    ctx.fillStyle   = skin.color || "#00e5ff";
    ctx.shadowColor = skin.glow  || "#00e5ff";
    ctx.shadowBlur  = 8;
    ctx.beginPath(); ctx.arc(W - 20 - i * 22, 18, 6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.shadowBlur = 0;
}
