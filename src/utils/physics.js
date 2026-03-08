// src/utils/physics.js
export const v2    = (x = 0, y = 0) => ({ x, y });
export const add   = (a, b) => ({ x: a.x + b.x, y: a.y + b.y });
export const sub   = (a, b) => ({ x: a.x - b.x, y: a.y - b.y });
export const scale = (v, s) => ({ x: v.x * s, y: v.y * s });
export const mag   = (v)    => Math.hypot(v.x, v.y);
export const norm  = (v)    => { const m = mag(v); return m > 0 ? scale(v, 1 / m) : { x: 0, y: 0 }; };
export const limit = (v, max) => { const m = mag(v); return m > max ? scale(v, max / m) : v; };
export const dist  = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const lerp  = (a, b, t) => a + (b - a) * t;
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const randRange = (lo, hi) => lo + Math.random() * (hi - lo);
