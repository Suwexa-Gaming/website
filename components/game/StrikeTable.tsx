"use client";

import { useEffect, useId, useRef, useState } from "react";

/**
 * A small playable carrom table made for this page: slide the striker along your line, pull it back, let go.
 * It is drawn with Carrom Crest's own board, coins and striker, racked the way the game racks them, and moved
 * with the game's physics settings (scripts/core/config.gd and physics.gd), all in millimetres. No rules and no
 * opponent, so it stays far simpler than the game itself.
 */

export const ART = "/images/carrom-crest/table";

/* Tables from the game's store, each a board with a rail, a coin set and a striker. Names are the game's
   (cosmetics.gd). The first, Pharaoh Gold on Black Ebony, is the one the table opens with; the others are
   top-priced boards paired the way the game's own store pictures pair them. */
export const TABLES = [
  { board: "pharaoh", coins: "ivory-jet", striker: "ebony", name: "Pharaoh Gold", rail: "Black Ebony", set: "Ivory & Jet", cue: "Ebony & Gold" },
  { board: "lavender", coins: "ivory-jet", striker: "ebony", name: "Lavender", rail: "Black Ebony", set: "Ivory & Jet", cue: "Ebony & Gold" },
  { board: "sandalwood", coins: "jaipur", striker: "rainbow", name: "Sandalwood Palace", rail: "Harlequin Marquetry", set: "Jaipur Star", cue: "Rainbow Marquetry" },
  { board: "rosewood", coins: "ivory-jet", striker: "gilded", name: "Rosewood Mandala", rail: "Rosewood & Brass", set: "Ivory & Jet", cue: "Gilded Crown" },
  { board: "saffron", coins: "glass-murano", striker: "spiral", name: "Saffron Paisley", rail: "Teal & Gold", set: "Murano", cue: "Royal Spiral" },
  { board: "glass-opal", coins: "glass-galaxy", striker: "galaxy", name: "Fire Opal", rail: "Sunset Lacquer", set: "Galaxy Glass", cue: "Galaxy" },
] as const;
type Look = (typeof TABLES)[number];
const TAU = Math.PI * 2;

/* The game's measures, in millimetres, with the board's centre at 0,0 and your side at the bottom. */
const HALF = 370;
export const SPAN = (HALF + 34) * 2; // the drawn board, rail included
export const POCKET_R = 24;
const POCKET_C = HALF - POCKET_R;
const CAPTURE = 22;
export const BASELINE_Y = HALF - 101.5 - 15.9;
const STRIKER_MAX_X = 235 - 15.9;
const COIN_R = 18;
const COIN_MASS = 5.5;
const STRIKER_R = 23;
const STRIKER_MASS = 15;
const SETUP_GAP = 0.25;
const COINS = 17;
export const POCKETS: V[] = [
  [-POCKET_C, -POCKET_C],
  [POCKET_C, -POCKET_C],
  [POCKET_C, POCKET_C],
  [-POCKET_C, POCKET_C],
];

/* The game's physics. */
export const TICK = 1 / 120;
const MAX_SUBSTEP_TRAVEL = 4;
const MAX_SUBSTEPS = 48;
const MAX_SHOT_TIME = 14;
const SLIDE_DECEL = 950;
const LINEAR_DRAG = 0.4;
const STOP_SPEED = 6;
const E_PIECE = 0.92;
const E_STRIKER = 0.88;
const E_WALL = 0.7;
const WALL_KEEP = 0.96;
const POCKET_BUSY = 0.3;
const POCKET_RATTLE = 0.45;
export const MIN_SPEED = 250;
export const MAX_SPEED = 4600;
export const POWER_CURVE = 1.4;
const MIN_FORWARD = 0.06;
/* How far you pull, on the board: about the game's 230 px of a 720 px wide phone. */
const PULL_DEAD = 20;
const PULL_FULL = 250;
const SINK_MS = 340;

export type V = [number, number];
export type Kind = "striker" | "white" | "black" | "queen";
export type Body = { kind: Kind; x: number; y: number; vx: number; vy: number; r: number; im: number; on: boolean };
export type World = { bodies: Body[]; time: number; busy: number[] };
type Sink = { kind: Kind; x: number; y: number; pocket: number; at: number };
type Aim = { dx: number; dy: number; power: number };
type Art = { board: HTMLImageElement; coins: HTMLImageElement; striker: HTMLImageElement };
type Note = "start" | "again" | "striker-in" | "cleared";
export type TableState = { x: number; legal: boolean; sunk: number; strikes: number; moving: boolean; note: Note };

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const add = (a: V, b: V, k = 1): V => [a[0] + b[0] * k, a[1] + b[1] * k];

/** The game's opening rack (board_setup.gd): the queen, a ring of eight and an outer ring of eight. */
export function rack(x = 0): World {
  const d = COIN_R * 2 + SETUP_GAP;
  const n = 8;
  const at = (a: number, r: number): V => [Math.cos(a) * r, Math.sin(a) * r];
  const r1 = Math.max(d, (d * 0.5) / Math.sin(Math.PI / n));
  const inner = Array.from({ length: n }, (_, k) => at(Math.PI / 2 + (k * TAU) / n, r1));
  const outerAngle = (k: number) => Math.PI / 2 + ((k + 0.5) * TAU) / n;
  // The outer ring sits as close in as it can without touching the inner ring or its own neighbours.
  let lo = r1;
  let hi = Math.max(r1 + d, (d * 0.5) / Math.sin(Math.PI / n)) + 0.01;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    let ok = 2 * mid * Math.sin(Math.PI / n) >= d;
    for (let k = 0; ok && k < n; k++) {
      const [ox, oy] = at(outerAngle(k), mid);
      ok = inner.every(([ix, iy]) => Math.hypot(ox - ix, oy - iy) >= d);
    }
    if (ok) hi = mid;
    else lo = mid;
  }
  const coin = (kind: Kind, [cx, cy]: V): Body => ({ kind, x: cx, y: cy, vx: 0, vy: 0, r: COIN_R, im: 1 / COIN_MASS, on: true });
  return {
    bodies: [
      { kind: "striker", x, y: BASELINE_Y, vx: 0, vy: 0, r: STRIKER_R, im: 1 / STRIKER_MASS, on: true },
      coin("queen", [0, 0]),
      ...inner.map((p, k) => coin(k % 2 === 0 ? "white" : "black", p)),
      ...Array.from({ length: n }, (_, k) => coin(k % 2 === 0 ? "black" : "white", at(outerAngle(k), hi))),
    ],
    time: 0,
    busy: [-1, -1, -1, -1],
  };
}

/* ---- Physics, as in the game's physics.gd ------------------------------------------------------------- */

function collide(a: Body, b: Body, dx: number, dy: number, dist: number, rs: number) {
  const nx = dx / dist;
  const ny = dy / dist;
  const sum = a.im + b.im;
  const overlap = rs - dist;
  a.x -= (nx * overlap * a.im) / sum;
  a.y -= (ny * overlap * a.im) / sum;
  b.x += (nx * overlap * b.im) / sum;
  b.y += (ny * overlap * b.im) / sum;
  const vn = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
  if (vn <= 0) return;
  const e = a.kind === "striker" || b.kind === "striker" ? E_STRIKER : E_PIECE;
  const impulse = ((1 + e) * vn) / sum;
  a.vx -= impulse * a.im * nx;
  a.vy -= impulse * a.im * ny;
  b.vx += impulse * b.im * nx;
  b.vy += impulse * b.im * ny;
}

/** A piece reaching a pocket that has just taken another bounces off the rim. */
function rattle(b: Body, [cx, cy]: V, ddx: number, ddy: number) {
  const d = Math.hypot(ddx, ddy);
  const nx = d > 1e-6 ? ddx / d : -Math.sign(cx) * 0.7071;
  const ny = d > 1e-6 ? ddy / d : -Math.sign(cy) * 0.7071;
  b.x = cx + nx * (CAPTURE + 0.5);
  b.y = cy + ny * (CAPTURE + 0.5);
  const vn = b.vx * nx + b.vy * ny;
  if (vn < 0) {
    b.vx -= (1 + POCKET_RATTLE) * vn * nx;
    b.vy -= (1 + POCKET_RATTLE) * vn * ny;
  }
  b.vx *= POCKET_RATTLE;
  b.vy *= POCKET_RATTLE;
}

function substep(w: World, dt: number, onPocket: (b: Body, pocket: number) => void) {
  const list = w.bodies;
  for (const b of list) {
    if (!b.on || (b.vx === 0 && b.vy === 0)) continue;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    const speed = Math.hypot(b.vx, b.vy);
    const next = (speed - SLIDE_DECEL * dt) * (1 - LINEAR_DRAG * dt);
    if (next <= STOP_SPEED) {
      b.vx = 0;
      b.vy = 0;
    } else {
      b.vx *= next / speed;
      b.vy *= next / speed;
    }
  }
  for (let i = 0; i < list.length; i++) {
    const a = list[i];
    if (!a.on) continue;
    for (let j = i + 1; j < list.length; j++) {
      const b = list[j];
      if (!b.on || (a.vx === 0 && a.vy === 0 && b.vx === 0 && b.vy === 0)) continue;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const rs = a.r + b.r;
      const d2 = dx * dx + dy * dy;
      if (d2 >= rs * rs || d2 === 0) continue;
      collide(a, b, dx, dy, Math.sqrt(d2), rs);
    }
  }
  for (const b of list) {
    if (!b.on) continue;
    const lim = HALF - b.r;
    if (b.x < -lim) {
      b.x = -lim;
      if (b.vx < 0) [b.vx, b.vy] = [-b.vx * E_WALL, b.vy * WALL_KEEP];
    } else if (b.x > lim) {
      b.x = lim;
      if (b.vx > 0) [b.vx, b.vy] = [-b.vx * E_WALL, b.vy * WALL_KEEP];
    }
    if (b.y < -lim) {
      b.y = -lim;
      if (b.vy < 0) [b.vy, b.vx] = [-b.vy * E_WALL, b.vx * WALL_KEEP];
    } else if (b.y > lim) {
      b.y = lim;
      if (b.vy > 0) [b.vy, b.vx] = [-b.vy * E_WALL, b.vx * WALL_KEEP];
    }
    for (let p = 0; p < 4; p++) {
      const ddx = b.x - POCKETS[p][0];
      const ddy = b.y - POCKETS[p][1];
      if (ddx * ddx + ddy * ddy >= CAPTURE * CAPTURE) continue;
      if (w.time < w.busy[p]) {
        rattle(b, POCKETS[p], ddx, ddy);
        break;
      }
      w.busy[p] = w.time + POCKET_BUSY;
      b.on = false;
      b.vx = 0;
      b.vy = 0;
      onPocket(b, p);
      break;
    }
  }
}

/** One fixed tick, split so nothing moves more than 4 mm per sub-step. Returns true while anything moves. */
export function tick(w: World, onPocket: (b: Body, pocket: number) => void) {
  let top = 0;
  for (const b of w.bodies) if (b.on) top = Math.max(top, b.vx * b.vx + b.vy * b.vy);
  if (top === 0) return false;
  const steps = clamp(Math.ceil((Math.sqrt(top) * TICK) / MAX_SUBSTEP_TRAVEL), 1, MAX_SUBSTEPS);
  for (let s = 0; s < steps; s++) substep(w, TICK / steps, onPocket);
  w.time += TICK;
  if (w.time >= MAX_SHOT_TIME) {
    for (const b of w.bodies) b.vx = b.vy = 0;
    return false;
  }
  return w.bodies.some((b) => b.on && (b.vx !== 0 || b.vy !== 0));
}

type Hit = { kind: "none" | "piece" | "wall"; at: V; target: Body | null; normal: V };

/** Casts the striker along a line and returns what it meets first, as the game's aim guide does. */
function cast(w: World, from: V, u: V, r: number): Hit {
  let best = Infinity;
  let hit: Hit = { kind: "none", at: add(from, u, 2000), target: null, normal: [0, 0] };
  for (const b of w.bodies) {
    if (!b.on || b.kind === "striker") continue;
    const rs = r + b.r;
    const fx = from[0] - b.x;
    const fy = from[1] - b.y;
    const along = fx * u[0] + fy * u[1];
    const disc = along * along - (fx * fx + fy * fy - rs * rs);
    if (disc < 0) continue;
    const t = -along - Math.sqrt(disc);
    if (t > 0 && t < best) {
      best = t;
      hit = { kind: "piece", at: add(from, u, t), target: b, normal: [0, 0] };
    }
  }
  const lim = HALF - r;
  for (const axis of [0, 1]) {
    if (Math.abs(u[axis]) < 1e-6) continue;
    const t = ((u[axis] > 0 ? lim : -lim) - from[axis]) / u[axis];
    if (t > 0 && t < best) {
      best = t;
      const normal: V = axis === 0 ? [-Math.sign(u[0]), 0] : [0, -Math.sign(u[1])];
      hit = { kind: "wall", at: add(from, u, t), target: null, normal };
    }
  }
  return hit;
}

/** Keeps a shot pointing up the board, never sideways along your own line. */
function forward(ux: number, uy: number): V {
  if (-uy >= MIN_FORWARD) return [ux, uy];
  const side = ux < 0 ? -1 : 1;
  return [side * Math.sqrt(1 - MIN_FORWARD * MIN_FORWARD), -MIN_FORWARD];
}

/* ---- Drawing: the game's aim guide (aim_view.gd), in millimetres ---------------------------------------- */

type RGB = [number, number, number];
const NEEDLE_LIGHT: RGB = [255, 240, 196];
const NEEDLE_GOLD: RGB = [232, 181, 82];
const NEEDLE_DEEP: RGB = [156, 106, 34];
const NEEDLE_STEEL: RGB = [90, 81, 72];
const HINT: RGB = [255, 217, 138];
const QUEEN_RED: RGB = [255, 51, 80];
const GOLD_LIGHT: RGB = [236, 203, 134];
const CRIMSON: RGB = [200, 52, 60];
const INK = "rgba(10,5,3,0.62)";
const ink = (a: number) => `rgba(10,5,3,${0.62 * a})`;
const rgba = (c: RGB, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const mix = (a: RGB, b: RGB, t: number): RGB => [0, 1, 2].map((i) => Math.round(a[i] + (b[i] - a[i]) * t)) as RGB;
const dark = (c: RGB, k: number): RGB => c.map((v) => Math.round(v * (1 - k))) as RGB;

/** Soft shots aqua, medium gold, full power coral. */
function powerColor(p: number): RGB {
  return p < 0.5 ? mix([63, 224, 197], [255, 201, 74], p * 2) : mix([255, 201, 74], [255, 90, 74], (p - 0.5) * 2);
}

function poly(ctx: CanvasRenderingContext2D, pts: V[], fill: string | CanvasGradient) {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function disc(ctx: CanvasRenderingContext2D, [x, y]: V, r: number, fill: string) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fillStyle = fill;
  ctx.fill();
}

function ring(ctx: CanvasRenderingContext2D, [x, y]: V, r: number, stroke: string, width: number, from = 0, to = TAU) {
  ctx.beginPath();
  ctx.arc(x, y, r, from, to);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.stroke();
}

function line(ctx: CanvasRenderingContext2D, a: V, b: V, stroke: string, width: number) {
  ctx.beginPath();
  ctx.moveTo(a[0], a[1]);
  ctx.lineTo(b[0], b[1]);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.stroke();
}

/** A tapering band from a to b, on a dark edge and a soft glow. */
function ribbon(ctx: CanvasRenderingContext2D, a: V, b: V, w0: number, w1: number, c0: RGB, a0: number, c1: RGB, a1: number) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (L < 2) return;
  const side: V = [(b[1] - a[1]) / L, -(b[0] - a[0]) / L];
  const band = (g0: number, g1: number, from: string, to: string) => {
    const g = ctx.createLinearGradient(a[0], a[1], b[0], b[1]);
    g.addColorStop(0, from);
    g.addColorStop(1, to);
    poly(ctx, [add(a, side, g0), add(b, side, g1), add(b, side, -g1), add(a, side, -g0)], g);
  };
  band(w0 + 6, w1 + 9, rgba(c1, 0), rgba(c1, 0.22));
  band(w0 + 1.6, w1 + 1.8, ink(0.3), INK);
  band(w0, w1, rgba(c0, a0), rgba(c1, a1));
  band(w0 * 0.3, w1 * 0.3, `rgba(255,255,255,${a0 * 0.6})`, "rgba(255,255,255,0.75)");
}

/** Small lights running along a line, towards b. */
function beads(ctx: CanvasRenderingContext2D, a: V, b: V, spacing: number, radius: number, col: RGB, alpha: number, pulse: number) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (L < 1) return;
  const u: V = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
  for (let s = pulse * spacing; s <= L; s += spacing) {
    disc(ctx, add(a, u, s), radius * clamp(s / L + 0.25, 0, 1), rgba(col, alpha * clamp(s / L + 0.15, 0, 1)));
  }
}

/** A compass needle with its tip at `tip`: two bright blade facets, a dark tail and a jewel at the pivot. */
function needle(ctx: CanvasRenderingContext2D, tip: V, u: V, length: number, half: number, jewel: RGB) {
  const side: V = [u[1], -u[0]];
  const waist = add(tip, u, -length * 0.66);
  const tail = add(tip, u, -length);
  const l = add(waist, side, half);
  const r = add(waist, side, -half);
  disc(ctx, waist, half * 2.1, rgba(jewel, 0.14));
  disc(ctx, add(tip, u, -length * 0.25), half * 1.5, rgba(jewel, 0.12));
  poly(ctx, [add(tip, u, 3), add(l, side, 2), add(tail, u, -2), add(r, side, -2)], INK);
  poly(ctx, [waist, l, tail], rgba(NEEDLE_STEEL));
  poly(ctx, [waist, tail, r], rgba(dark(NEEDLE_STEEL, 0.35)));
  poly(ctx, [tip, l, waist], rgba(NEEDLE_LIGHT));
  poly(ctx, [tip, waist, r], rgba(mix(NEEDLE_GOLD, NEEDLE_DEEP, 0.45)));
  ctx.beginPath();
  [tip, l, tail, r].forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.strokeStyle = rgba(dark(NEEDLE_DEEP, 0.4), 0.9);
  ctx.lineWidth = 1.2;
  ctx.stroke();
  const gem = half * 0.52;
  disc(ctx, waist, gem + 2.4, rgba(NEEDLE_DEEP));
  disc(ctx, waist, gem + 1.2, rgba(NEEDLE_LIGHT));
  disc(ctx, waist, gem, rgba(jewel));
  disc(ctx, add(add(waist, u, gem * 0.3), side, gem * 0.3), gem * 0.3, "rgba(255,255,255,0.85)");
}

/** A fine thread with small diamonds of light travelling along it, towards b. */
function thread(ctx: CanvasRenderingContext2D, a: V, b: V, pulse: number) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (L < 1) return;
  const u: V = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
  const side: V = [u[1], -u[0]];
  line(ctx, a, b, INK, 3.4);
  line(ctx, a, b, rgba(NEEDLE_LIGHT, 0.5), 1.5);
  const spacing = 22;
  for (let s = pulse * spacing; s <= L; s += spacing) {
    const c = add(a, u, s);
    const fade = clamp(Math.min(s, L - s) / 16, 0, 1);
    if (fade <= 0.02) continue;
    const q = 5 * (0.55 + 0.45 * fade);
    const diamond = (along: number, across: number): V[] => [add(c, u, along), add(c, side, across), add(c, u, -along), add(c, side, -across)];
    poly(ctx, diamond(q * 1.7 + 1.5, q * 0.62 + 1.5), ink(fade));
    poly(ctx, diamond(q * 1.7, q * 0.62), rgba(NEEDLE_LIGHT, fade));
  }
}

function drawAim(ctx: CanvasRenderingContext2D, w: World, s: V, aim: Aim, pulse: number) {
  const r = STRIKER_R;
  const dir: V = [aim.dx, aim.dy];
  const p = aim.power;
  const col = powerColor(p);
  // Power gauge: a thin ring round the striker that fills from behind, closing at the front at full power.
  const gr = r + 15;
  const back = Math.atan2(-dir[1], -dir[0]);
  const span = Math.PI * clamp(p, 0.02, 1);
  disc(ctx, s, gr + 7, rgba(col, 0.06 + 0.1 * p));
  ring(ctx, s, gr, "rgba(255,255,255,0.22)", 3);
  ring(ctx, s, gr, rgba(col, 0.35), 9, back - span, back + span);
  ring(ctx, s, gr, rgba(col), 4, back - span, back + span);
  const sd: V = [dir[1], -dir[0]];
  for (let k = 0; k < 1 + Math.floor(p * 4); k++) {
    const c = add(s, dir, -(gr + 14 + k * 13));
    ctx.beginPath();
    const pts = [add(add(c, dir, 4), sd, 6), add(c, dir, -3), add(add(c, dir, 4), sd, -6)];
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.strokeStyle = `rgba(255,255,255,${0.55 - k * 0.1})`;
    ctx.lineWidth = 2.2;
    ctx.stroke();
  }
  // Power arrow: it stops short of the contact so it never hides the coin it points at.
  const hit = cast(w, s, dir, r);
  const room = Math.hypot(hit.at[0] - s[0], hit.at[1] - s[1]) - r * 2 - 22;
  const length = Math.min(46 + 120 * p, Math.max(room, 30));
  const a = add(s, dir, r + 18);
  const tip = add(a, dir, length);
  const needleLength = Math.min(58, length * 0.62);
  const base = add(tip, dir, -needleLength);
  ribbon(ctx, a, add(base, dir, 6), 1.5, 5, col, 0, col, 1);
  beads(ctx, a, base, 26, 2.6, NEEDLE_LIGHT, 0.9, pulse);
  needle(ctx, tip, dir, needleLength, 11 + 3 * p, col);
  // The guide: a thread to the first contact, and what happens there.
  let end = hit.at;
  let kind = hit.kind;
  const travelled = Math.hypot(end[0] - s[0], end[1] - s[1]);
  const maxLen = 720;
  if (travelled > maxLen) {
    end = add(s, dir, maxLen);
    kind = "none";
  }
  if (Math.hypot(end[0] - s[0], end[1] - s[1]) > length + r + 24) thread(ctx, add(tip, dir, 6), end, pulse);
  if (kind === "piece" && hit.target) {
    const tp: V = [hit.target.x, hit.target.y];
    const dn = Math.hypot(tp[0] - end[0], tp[1] - end[1]) || 1;
    const n: V = [(tp[0] - end[0]) / dn, (tp[1] - end[1]) / dn];
    // Where the striker will stand, the coin it meets, the moment they touch.
    disc(ctx, end, r, rgba(NEEDLE_LIGHT, 0.08));
    ring(ctx, end, r, INK, 3.2);
    ring(ctx, end, r, rgba(NEEDLE_LIGHT, 0.75), 1.6);
    for (let k = 0; k < 4; k++) {
      const ang = Math.atan2(dir[1], dir[0]) + (k * TAU) / 4;
      const v: V = [Math.cos(ang), Math.sin(ang)];
      line(ctx, add(end, v, r - 7), add(end, v, r - 1), rgba(NEEDLE_LIGHT, 0.75), 1.6);
    }
    const inner = COIN_R + 4;
    ring(ctx, tp, inner + pulse * 9, rgba(HINT, (1 - pulse) * 0.55), 2);
    ring(ctx, tp, inner, INK, 4.6);
    ring(ctx, tp, inner, rgba(HINT), 2.4);
    const spin = (pulse * TAU) / 6;
    for (let k = 0; k < 6; k++) {
      const from = spin + (k * TAU) / 6;
      ring(ctx, tp, inner + 6, INK, 4, from, from + TAU / 10);
      ring(ctx, tp, inner + 6, rgba(NEEDLE_LIGHT), 2, from, from + TAU / 10);
    }
    // The struck coin's way: a short band of light into a small needle.
    const ca = add(tp, n, COIN_R + 9);
    const cb = add(tp, n, 70);
    const cl = Math.min(30, Math.hypot(cb[0] - ca[0], cb[1] - ca[1]) * 0.6);
    const cbase = add(cb, n, -cl);
    ribbon(ctx, ca, add(cbase, n, 4), 1, 3.5, HINT, 0.15, HINT, 0.95);
    beads(ctx, ca, cbase, 16, 2, NEEDLE_LIGHT, 0.9, pulse);
    needle(ctx, cb, n, cl, 7.5, QUEEN_RED);
    // A glint at the moment of touch.
    const g = add(end, n, r);
    const size = 11 + 3 * Math.sin(pulse * TAU);
    disc(ctx, g, size * 1.1, rgba(NEEDLE_LIGHT, 0.2));
    poly(ctx, [add(g, [1, 0], size), add(g, [0, -1], size * 0.14), add(g, [-1, 0], size), add(g, [0, 1], size * 0.14)], "rgba(255,250,230,0.95)");
    poly(ctx, [add(g, [0, -1], size), add(g, [1, 0], size * 0.14), add(g, [0, 1], size), add(g, [-1, 0], size * 0.14)], "rgba(255,250,230,0.95)");
    disc(ctx, g, size * 0.2, "#fff");
    // The striker's way after contact.
    const along = dir[0] * n[0] + dir[1] * n[1];
    const t: V = [dir[0] - n[0] * along, dir[1] - n[1] * along];
    const tl = Math.hypot(t[0], t[1]);
    if (tl > 0.05) {
      for (let k = 0; k <= 5; k++) disc(ctx, add(end, t, (k * 10) / tl), 1.8, "rgba(255,255,255,0.45)");
    }
  } else if (kind === "wall") {
    const nd = dir[0] * hit.normal[0] + dir[1] * hit.normal[1];
    const refl: V = [dir[0] - 2 * nd * hit.normal[0], dir[1] - 2 * nd * hit.normal[1]];
    const rem = Math.max(60, (maxLen - travelled) * 0.45);
    const next = cast(w, end, refl, r).at;
    const far = Math.min(rem, Math.hypot(next[0] - end[0], next[1] - end[1]));
    for (let k = 0; k * 11 <= far; k++) disc(ctx, add(end, refl, k * 11), 2.2, "rgba(255,255,255,0.55)");
  }
}

/* ---- The table ----------------------------------------------------------------------------------------- */

export const CELL = 144; // coins-*.webp: Player 1's colour, Player 2's colour, the queen, the shadow
export const CELLS: Record<Kind, number> = { white: 0, black: 1, queen: 2, striker: -1 };

class Table {
  world = rack();
  sinks: Sink[] = [];
  art: Art | null = null;
  ctx: CanvasRenderingContext2D | null = null;
  pull: Aim | null = null;
  keys: { angle: number; power: number } | null = null;
  moving = false;
  touched = false;
  visible = false;
  reduced = false;
  dead = false;
  strikes = 0;
  home = 0;
  note: Note = "start";
  raf = 0;
  last = 0;
  acc = 0;
  canvas: HTMLCanvasElement;
  report: (state: TableState) => void;
  onReady: (look: Look) => void;
  want: Look = TABLES[0];

  constructor(canvas: HTMLCanvasElement, report: (state: TableState) => void, onReady: (look: Look) => void) {
    this.canvas = canvas;
    this.report = report;
    this.onReady = onReady;
  }

  get striker() {
    return this.world.bodies[0];
  }

  sunk() {
    return this.world.bodies.filter((b) => b.kind !== "striker" && !b.on).length;
  }

  legalAt(x: number) {
    return !this.world.bodies.some((b) => b.on && b.kind !== "striker" && Math.hypot(b.x - x, b.y - BASELINE_Y) < b.r + STRIKER_R);
  }

  emit(note: Note) {
    if (this.dead) return;
    const x = this.striker.x;
    this.report({ x, legal: this.legalAt(x), sunk: this.sunk(), strikes: this.strikes, moving: this.moving, note });
  }

  /** Sizes the drawing surface to the screen, at up to twice its layout size so it stays sharp. */
  resize(cssWidth: number) {
    const size = Math.round(cssWidth * Math.min(window.devicePixelRatio || 1, 2));
    if (!size || size === this.canvas.width) return;
    this.canvas.width = size;
    this.canvas.height = size;
    this.paint();
  }

  /** Fetches a table's pictures and swaps them in once all three are ready; the coins stay where they are. */
  load(look: Look = this.want) {
    this.want = look;
    const big = this.canvas.width > 1000;
    const image = (src: string) =>
      new Promise<HTMLImageElement>((done, fail) => {
        const img = new Image();
        img.decoding = "async";
        img.onload = () => done(img);
        img.onerror = fail;
        img.src = src;
      });
    Promise.all([
      image(`${ART}/board-${look.board}-${big ? 1440 : 960}.webp`),
      image(`${ART}/coins-${look.coins}.webp`),
      image(`${ART}/striker-${look.striker}.webp`),
    ])
      .then(([board, coins, striker]) => {
        if (this.dead || this.want !== look) return;
        this.art = { board, coins, striker };
        this.ctx = this.canvas.getContext("2d");
        this.onReady(look);
        this.paint();
        this.kick();
      })
      .catch(() => {});
  }

  destroy() {
    this.dead = true;
    cancelAnimationFrame(this.raf);
  }

  toBoard(clientX: number, clientY: number): V {
    const r = this.canvas.getBoundingClientRect();
    return [((clientX - r.left) / r.width - 0.5) * SPAN, ((clientY - r.top) / r.height - 0.5) * SPAN];
  }

  /** How close to the striker a press must land to aim rather than slide it: never under 24 screen pixels. */
  reach() {
    const width = this.canvas.getBoundingClientRect().width || SPAN;
    return Math.max(STRIKER_R * 2, (24 * SPAN) / width);
  }

  near(clientX: number, clientY: number) {
    const [x, y] = this.toBoard(clientX, clientY);
    return Math.hypot(x - this.striker.x, y - this.striker.y) <= this.reach();
  }

  place(x: number) {
    if (this.moving || !this.art) return;
    this.striker.x = clamp(x, -STRIKER_MAX_X, STRIKER_MAX_X);
    this.striker.y = BASELINE_Y;
    this.touched = true;
    this.emit(this.note);
    this.paint();
  }

  press(clientX: number, clientY: number): "aim" | "place" | null {
    if (this.moving || !this.art) return null;
    this.keys = null;
    this.touched = true;
    if (this.near(clientX, clientY)) {
      this.pull = null;
      return "aim";
    }
    this.place(this.toBoard(clientX, clientY)[0]);
    return "place";
  }

  drag(mode: "aim" | "place", clientX: number, clientY: number) {
    const [x, y] = this.toBoard(clientX, clientY);
    if (mode === "place") return this.place(x);
    // Pull back like a catapult: the shot goes the other way from your finger.
    const dx = x - this.striker.x;
    const dy = y - this.striker.y;
    const pull = Math.hypot(dx, dy);
    if (pull <= PULL_DEAD) this.pull = null;
    else {
      const [ux, uy] = forward(-dx / pull, -dy / pull);
      this.pull = { dx: ux, dy: uy, power: clamp((pull - PULL_DEAD) / (PULL_FULL - PULL_DEAD), 0, 1) };
    }
    this.kick();
  }

  release() {
    const aim = this.pull;
    this.pull = null;
    if (aim) this.strike(aim);
    else this.paint();
  }

  cancel() {
    this.pull = null;
    this.paint();
  }

  /** Keyboard play: left and right aim, up and down set the power, Space or Enter strikes. */
  key(key: string, fine: boolean): string | null {
    const ours = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", " ", "Enter", "Escape"].includes(key);
    if (!ours) return null;
    if (this.moving || !this.art) return "";
    const k = this.keys ?? { angle: -Math.PI / 2, power: 0.55 };
    const step = ((fine ? 0.5 : 2) * Math.PI) / 180;
    const limit = Math.asin(MIN_FORWARD);
    if (key === "ArrowLeft") k.angle -= step;
    else if (key === "ArrowRight") k.angle += step;
    else if (key === "ArrowUp") k.power += 0.05;
    else if (key === "ArrowDown") k.power -= 0.05;
    else if (key === " " || key === "Enter") {
      this.keys = k;
      this.strike(this.keyAim(k));
      return "";
    } else {
      this.keys = null;
      this.paint();
      return "";
    }
    k.angle = clamp(k.angle, -Math.PI + limit, -limit);
    k.power = clamp(Math.round(k.power * 20) / 20, 0.05, 1);
    this.keys = k;
    this.touched = true;
    this.kick();
    const turn = Math.round(((k.angle + Math.PI / 2) * 180) / Math.PI);
    const where = turn === 0 ? "straight ahead" : `${Math.abs(turn)} degrees ${turn < 0 ? "left" : "right"}`;
    return `Aim ${where}, power ${Math.round(k.power * 100)} percent.`;
  }

  keyAim(k: { angle: number; power: number }): Aim {
    return { dx: Math.cos(k.angle), dy: Math.sin(k.angle), power: k.power };
  }

  blur() {
    this.keys = null;
    this.paint();
  }

  strike(aim: Aim) {
    if (this.moving || !this.legalAt(this.striker.x)) return this.paint();
    const speed = MIN_SPEED + (MAX_SPEED - MIN_SPEED) * Math.pow(aim.power, POWER_CURVE);
    this.home = this.striker.x;
    this.world.time = 0;
    this.world.busy = [-1, -1, -1, -1];
    this.striker.vx = aim.dx * speed;
    this.striker.vy = aim.dy * speed;
    this.moving = true;
    this.strikes += 1;
    this.last = performance.now();
    this.acc = 0;
    this.emit(this.note);
    this.kick();
  }

  pocketed = (b: Body, pocket: number) => {
    if (!this.reduced) this.sinks.push({ kind: b.kind, x: b.x, y: b.y, pocket, at: performance.now() });
  };

  /** The shot is over: the striker goes back to where you placed it, or the nearest free spot. */
  settle() {
    const s = this.striker;
    const went = !s.on;
    s.on = true;
    s.vx = s.vy = 0;
    s.y = BASELINE_Y;
    s.x = this.home;
    if (!this.legalAt(s.x)) {
      for (let d = 3; d <= STRIKER_MAX_X * 2; d += 3) {
        const free = [this.home - d, this.home + d].find((x) => Math.abs(x) <= STRIKER_MAX_X && this.legalAt(x));
        if (free !== undefined) {
          s.x = free;
          break;
        }
      }
    }
    this.note = this.sunk() >= COINS ? "cleared" : went ? "striker-in" : "again";
    this.emit(this.note);
  }

  reset() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.world = rack();
    this.sinks = [];
    this.moving = false;
    this.pull = null;
    this.keys = null;
    this.strikes = 0;
    this.home = 0;
    this.note = "start";
    this.emit(this.note);
    this.paint();
  }

  kick() {
    if (!this.raf && !this.dead) this.raf = requestAnimationFrame(this.frame);
  }

  frame = (now: number) => {
    this.raf = 0;
    if (this.moving) {
      this.acc += Math.min((now - this.last) / 1000, 0.1);
      this.last = now;
      while (this.acc >= TICK && this.moving) {
        this.moving = tick(this.world, this.pocketed);
        this.acc -= TICK;
      }
      if (!this.moving) this.settle();
    }
    this.sinks = this.sinks.filter((s) => now - s.at < SINK_MS);
    this.paint(now);
    // Keep drawing only while something moves: a shot, a coin dropping, the aim guide's lights, or the
    // striker's ring calling for a first touch while the table is on screen.
    const lively = !this.reduced && (this.pull || this.keys || (!this.touched && this.visible));
    if (this.moving || this.sinks.length || lively) this.kick();
  };

  piece(ctx: CanvasRenderingContext2D, art: Art, kind: Kind, x: number, y: number, r: number) {
    // A fine dark outline where the piece meets the board, then the piece, lit from the top left.
    ring(ctx, [x, y], r + 0.15, "rgba(13,8,5,0.55)", 1.3);
    const size = (r * 2) / 0.985;
    if (kind === "striker") ctx.drawImage(art.striker, x - size / 2, y - size / 2, size, size);
    else ctx.drawImage(art.coins, CELLS[kind] * CELL, 0, CELL, CELL, x - size / 2, y - size / 2, size, size);
  }

  paint(now = performance.now()) {
    const { ctx, art } = this;
    if (!ctx || !art) return;
    const W = this.canvas.width;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, W, W);
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(art.board, 0, 0, W, W);
    const k = W / SPAN;
    ctx.setTransform(k, 0, 0, k, W / 2, W / 2);
    ctx.lineCap = "butt";
    const pulse = this.reduced ? 0 : ((now / 1000) * 1.6) % 1;

    // Coins dropping into a pocket: drawn inside the hole, sliding to its middle and into the dark.
    for (const sink of this.sinks) {
      const t = clamp((now - sink.at) / SINK_MS, 0, 1);
      const e = t * t;
      const [cx, cy] = POCKETS[sink.pocket];
      const r = (sink.kind === "striker" ? STRIKER_R : COIN_R) * (1 - 0.38 * e);
      const x = sink.x + (cx - sink.x) * e;
      const y = sink.y + (cy - sink.y) * e;
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, POCKET_R, 0, TAU);
      ctx.clip();
      this.piece(ctx, art, sink.kind, x, y, r);
      disc(ctx, [x, y], r + 1, `rgba(0,0,0,${Math.min(1, t * 1.25) * 0.88})`);
      ctx.restore();
    }

    const on = this.world.bodies.filter((b) => b.on);
    ctx.globalAlpha = 0.85;
    for (const b of on) {
      const size = b.r * 2 * 1.55;
      ctx.drawImage(art.coins, 3 * CELL, 0, CELL, CELL, b.x + 2.6 - size / 2, b.y + 4.2 - size / 2, size, size);
    }
    ctx.globalAlpha = 1;
    for (const b of on) this.piece(ctx, art, b.kind, b.x, b.y, b.r);

    if (this.moving) return;
    const s: V = [this.striker.x, this.striker.y];
    const legal = this.legalAt(s[0]);
    const aim = this.pull ?? (this.keys ? this.keyAim(this.keys) : null);
    if (aim && legal) return drawAim(ctx, this.world, s, aim, pulse);
    // Placement ring: gold when the striker can play from here, crimson with a cross when it sits on a coin.
    const col = legal ? rgba(GOLD_LIGHT, 0.85) : rgba(CRIMSON, 0.95);
    if (!this.touched && !this.reduced) ring(ctx, s, STRIKER_R + 4 + pulse * 10, legal ? rgba(GOLD_LIGHT, (1 - pulse) * 0.7) : rgba(CRIMSON, (1 - pulse) * 0.7), 2.5);
    ring(ctx, s, STRIKER_R + 3, col, 2);
    if (!legal) {
      const q = STRIKER_R * 0.45;
      line(ctx, add(s, [-q, -q]), add(s, [q, q]), rgba(CRIMSON), 3);
      line(ctx, add(s, [q, -q]), add(s, [-q, q]), rgba(CRIMSON), 3);
    }
  }
}

const HINTS: Record<Note, string> = {
  start: "Slide the striker along your line, then pull it back and let go.",
  again: "Again, as often as you like.",
  "striker-in": "The striker went in. It is back on your line.",
  cleared: "Table cleared. Very nicely done.",
};

export function StrikeTable() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const table = useRef<Table | null>(null);
  const drag = useRef<"aim" | "place" | null>(null);
  const [look, setLook] = useState<Look | null>(null);
  const [pick, setPick] = useState(0);
  const [state, setState] = useState<TableState>({ x: 0, legal: true, sunk: 0, strikes: 0, moving: false, note: "start" });
  const [spoken, setSpoken] = useState("");
  const statusId = useId();

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const t = new Table(canvas, setState, setLook);
    table.current = t;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const setMotion = () => {
      t.reduced = motion.matches;
    };
    setMotion();
    motion.addEventListener("change", setMotion);
    const sized = new ResizeObserver(([entry]) => t.resize(entry.contentRect.width));
    sized.observe(wrap);
    // The table sits far down the page, so its pictures load only once it comes close to the screen.
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        t.resize(wrap.getBoundingClientRect().width);
        t.load();
      },
      { rootMargin: "600px 0px" },
    );
    near.observe(wrap);
    const seen = new IntersectionObserver(([entry]) => {
      t.visible = entry.isIntersecting;
      if (t.visible) t.kick();
    });
    seen.observe(wrap);
    return () => {
      motion.removeEventListener("change", setMotion);
      sized.disconnect();
      near.disconnect();
      seen.disconnect();
      t.destroy();
    };
  }, []);

  const hint = !state.legal && !state.moving ? "Slide the striker clear of the coin." : HINTS[state.note];
  const count = `${state.sunk} of ${COINS} sunk${state.strikes ? ` in ${state.strikes} ${state.strikes === 1 ? "strike" : "strikes"}` : ""}.`;
  const side = Math.round((Math.abs(state.x) / STRIKER_MAX_X) * 100);

  return (
    <div>
      <div ref={wrapRef} className="relative aspect-square w-full [filter:drop-shadow(0_1.75rem_2.75rem_rgb(0_0_0/0.55))]">
        <canvas ref={canvasRef} className="block h-full w-full" aria-hidden="true" />
        {/* Only your end of the table takes touch, so the page still scrolls over the rest of it. */}
        <button
          type="button"
          aria-label="Striker. Left and right arrows aim, up and down set the power, Space strikes."
          aria-describedby={statusId}
          className="absolute top-[74%] bottom-0 left-[17.5%] w-[65%] cursor-ew-resize touch-none focus-visible:outline-offset-[-2px]"
          onPointerDown={(event) => {
            const mode = table.current?.press(event.clientX, event.clientY);
            if (!mode) return;
            drag.current = mode;
            event.currentTarget.setPointerCapture(event.pointerId);
            if (mode === "aim") event.currentTarget.style.cursor = "grabbing";
          }}
          onPointerMove={(event) => {
            if (drag.current) return table.current?.drag(drag.current, event.clientX, event.clientY);
            if (event.pointerType === "mouse") event.currentTarget.style.cursor = table.current?.near(event.clientX, event.clientY) ? "grab" : "";
          }}
          onPointerUp={(event) => {
            const mode = drag.current;
            drag.current = null;
            event.currentTarget.style.cursor = "";
            if (mode === "aim") table.current?.release();
          }}
          onPointerCancel={(event) => {
            drag.current = null;
            event.currentTarget.style.cursor = "";
            table.current?.cancel();
          }}
          onKeyDown={(event) => {
            const said = table.current?.key(event.key, event.shiftKey);
            if (said === null || said === undefined) return;
            event.preventDefault();
            if (said) setSpoken(said);
          }}
          onBlur={() => table.current?.blur()}
        />
      </div>

      {/* The game's slider: its handle sits right under the striker, across the same span as your line. */}
      <div className="mt-6 flex justify-center">
        <input
          type="range"
          min={-219}
          max={219}
          step={3}
          value={Math.round(state.x)}
          disabled={state.moving || !look}
          aria-label="Striker position along your line"
          aria-valuetext={side === 0 ? "Centre" : `${side} percent ${state.x < 0 ? "left" : "right"}`}
          onChange={(event) => table.current?.place(Number(event.target.value))}
          className="striker-slider"
          style={{ ["--striker" as string]: look ? `url(${ART}/striker-${look.striker}.webp)` : "none" }}
        />
      </div>

      <div className="mt-5 flex items-start justify-between gap-4 text-sm text-ash">
        <p id={statusId} aria-live="polite">
          {hint} <span className="text-bone">{count}</span>
        </p>
        <button type="button" onClick={() => table.current?.reset()} className="eyebrow -mt-1.5 shrink-0 py-2 text-[0.62rem] text-bone hover:text-gold">
          Reset
        </button>
      </div>

      {/* Switching tables changes only the look: the coins stay where they are. */}
      <div className="mt-6 border-t border-line pt-5">
        <p className="eyebrow text-[0.62rem] text-ash">Tables from the game&apos;s store</p>
        <div role="group" aria-label="Table" className="mt-3 flex flex-wrap gap-x-6 gap-y-1">
          {TABLES.map((option, i) => (
            <button
              key={option.board}
              type="button"
              aria-pressed={pick === i}
              aria-label={`${option.name} board, ${option.rail} rail, ${option.set} coins, ${option.cue} striker`}
              onClick={() => {
                setPick(i);
                table.current?.load(option);
              }}
              className={`border-b py-1.5 font-text text-[0.95rem] transition-colors ${pick === i ? "border-gold text-gold" : "border-transparent text-bone/75 hover:text-bone"}`}
            >
              {option.name}
            </button>
          ))}
        </div>
        <p className="mt-2 text-xs text-ash">
          {TABLES[pick].rail} rail · {TABLES[pick].set} coins · {TABLES[pick].cue} striker
        </p>
      </div>
      <p className="sr-only" aria-live="polite">
        {spoken}
      </p>
    </div>
  );
}
