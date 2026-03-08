// src/utils/boids.js
import { add, sub, scale, norm, limit, dist, v2 } from "./physics";

const W_SEP = 2.2, W_ALI = 1.0, W_COH = 0.9, W_HUNT = 1.6;
const SEP_DIST = 42, VIS_DIST = 90, HUNT_DIST = 280;
const MAX_SPEED = 2.4, MAX_FORCE = 0.08;

export function boidsStep(enemies, player, history) {
  // Predict player position from movement memory
  let predictX = player.x, predictY = player.y;
  if (history.length > 8) {
    const recent = history.slice(-8);
    const avgVx  = recent.reduce((s, h) => s + h.vx, 0) / recent.length;
    const avgVy  = recent.reduce((s, h) => s + h.vy, 0) / recent.length;
    predictX += avgVx * 18;
    predictY += avgVy * 18;
  }

  const alive = enemies.filter((e) => e.alive);

  alive.forEach((e) => {
    let sep = v2(), ali = v2(), coh = v2(), hunt = v2();
    let sepN = 0, aliN = 0, cohN = 0;

    alive.forEach((o) => {
      if (o.id === e.id) return;
      const d = dist(e, o);
      if (d < SEP_DIST) { sep = add(sep, norm(sub(e, o))); sepN++; }
      if (d < VIS_DIST) {
        ali = add(ali, { x: o.vx, y: o.vy }); aliN++;
        coh = add(coh, { x: o.x, y: o.y });   cohN++;
      }
    });

    if (sepN > 0) sep = scale(sep, 1 / sepN);
    if (aliN > 0) { ali = scale(ali, 1 / aliN); ali = sub(ali, { x: e.vx, y: e.vy }); }
    if (cohN > 0) { coh = scale(coh, 1 / cohN); coh = sub(coh, { x: e.x, y: e.y }); }

    const dp = dist(e, { x: predictX, y: predictY });
    if (dp < HUNT_DIST) {
      hunt = norm(sub({ x: predictX, y: predictY }, e));
      e.heat = Math.min(1, e.heat + 0.05);
    } else {
      e.heat = Math.max(0, e.heat - 0.02);
    }

    const steer = add(
      add(scale(sep, W_SEP), scale(ali, W_ALI)),
      add(scale(coh, W_COH), scale(hunt, W_HUNT))
    );
    const force    = limit(steer, MAX_FORCE);
    const maxSpeed = MAX_SPEED + e.heat * 1.2;
    const newVel   = limit({ x: e.vx + force.x, y: e.vy + force.y }, maxSpeed);
    e.vx = newVel.x;
    e.vy = newVel.y;

    e.x += e.vx;
    e.y += e.vy;

    const W = 900, H = 600;
    if (e.x < -20) e.x = W + 20; if (e.x > W + 20) e.x = -20;
    if (e.y < -20) e.y = H + 20; if (e.y > H + 20) e.y = -20;

    e.trail.push({ x: e.x, y: e.y });
    if (e.trail.length > 12) e.trail.shift();
  });
}

export function mkEnemy(id, W = 900, H = 600) {
  const angle = Math.random() * Math.PI * 2;
  let x, y;
  if (Math.random() < 0.5) { x = Math.random() < 0.5 ? 0 : W; y = Math.random() * H; }
  else                      { x = Math.random() * W; y = Math.random() < 0.5 ? 0 : H; }
  return {
    id, x, y,
    vx: Math.cos(angle) * MAX_SPEED * 0.5,
    vy: Math.sin(angle) * MAX_SPEED * 0.5,
    trail: [],
    heat: 0,
    alive: true,
  };
}
