"use client";

import { useEffect, useRef } from "react";
import {
  ART,
  BASELINE_Y,
  type Body,
  CELL,
  CELLS,
  type Kind,
  MAX_SPEED,
  MIN_SPEED,
  POCKET_R,
  POCKETS,
  POWER_CURVE,
  rack,
  SPAN,
  TICK,
  tick,
  type V,
  type World,
} from "@/components/game/StrikeTable";

/**
 * The game's physics made visible, for Game technology. Like the game's computer opponent, it tests break
 * shots before it plays: 25 of them, each run to the end with the same physics as the playable table above,
 * all in this browser. Every tested striker path shows as a faint line, then the shot that sinks the most is
 * played out live, each piece leaving a trail. With reduced motion it is one still: the paths and the trails.
 */

const TABLE = { board: "rosewood", coins: "ivory-jet", striker: "gilded" };
const POWER = 0.95;
const STARTS = [-160, -80, 0, 80, 160];
const TARGETS = [-54, -27, 0, 27, 54];

const THINK_MS = 2800;
const PICK_MS = 700;
const HOLD_MS = 3400;
const FADE_MS = 900;
const SINK_MS = 340;

type Shot = { x: number; dx: number; dy: number };
type Tested = Shot & { path: V[]; score: number };
type Art = { board: HTMLImageElement; coins: HTMLImageElement; striker: HTMLImageElement };
type Sink = { kind: Kind; x: number; y: number; pocket: number; at: number };

const TRAIL: Record<Kind, string> = {
  striker: "rgba(255,201,74,0.95)",
  white: "rgba(246,236,214,0.75)",
  black: "rgba(214,160,86,0.7)",
  queen: "rgba(255,51,80,0.9)",
};

const shots: Shot[] = STARTS.flatMap((x) =>
  TARGETS.map((tx) => {
    const len = Math.hypot(tx - x, BASELINE_Y);
    return { x, dx: (tx - x) / len, dy: -BASELINE_Y / len };
  }),
);

function launch(shot: Shot): World {
  const world = rack(shot.x);
  const speed = MIN_SPEED + (MAX_SPEED - MIN_SPEED) * Math.pow(POWER, POWER_CURVE);
  world.bodies[0].vx = shot.dx * speed;
  world.bodies[0].vy = shot.dy * speed;
  return world;
}

/** Runs one shot to the end. Coins sunk score a point each; the striker going in costs one, as a foul. */
function test(shot: Shot): Tested {
  const world = launch(shot);
  const striker = world.bodies[0];
  const path: V[] = [[striker.x, striker.y]];
  let score = 0;
  let n = 0;
  while (tick(world, (b) => (score += b.kind === "striker" ? -1 : b.kind === "queen" ? 1.2 : 1))) {
    if (striker.on && ++n % 2 === 0) path.push([striker.x, striker.y]);
  }
  if (striker.on) path.push([striker.x, striker.y]);
  return { ...shot, path, score };
}

function stroke(ctx: CanvasRenderingContext2D, pts: V[], style: string, width: number) {
  if (pts.length < 2) return;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.strokeStyle = style;
  ctx.lineWidth = width;
  ctx.stroke();
}

export function ShotLab() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let art: Art | null = null;
    let tested: Tested[] = [];
    let best: Tested | null = null;
    let world: World | null = null;
    let trails: V[][] = [];
    let sinks: Sink[] = [];
    let cycle = 0;
    let stopped = 0;
    let acc = 0;
    let last = 0;
    let raf = 0;
    let visible = false;
    let dead = false;

    const place = () => {
      const W = canvas.width;
      const H = canvas.height;
      if (W / H > 1.9) {
        const size = H * 0.94;
        return { size, cx: Math.min(W * 0.7, W - size / 2 - W * 0.04), cy: H / 2 };
      }
      const size = Math.min(W * 0.92, H * 0.94);
      return { size, cx: W / 2, cy: H / 2 };
    };

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(r.width * dpr);
      canvas.height = Math.round(r.height * dpr);
      draw(performance.now());
    };

    const start = (now: number) => {
      if (!best) return;
      world = launch(best);
      trails = world.bodies.map((b) => [[b.x, b.y]]);
      sinks = [];
      cycle = now;
      stopped = 0;
      acc = 0;
    };

    const step = (now: number, dt: number) => {
      if (!best || !world) return;
      const t = now - cycle;
      if (t < THINK_MS + PICK_MS || stopped) {
        if (stopped && now - stopped > HOLD_MS + FADE_MS) start(now);
        return;
      }
      acc += Math.min(dt, 0.1);
      let moving = true;
      while (acc >= TICK && moving) {
        acc -= TICK;
        moving = tick(world, (b, pocket) => sinks.push({ kind: b.kind, x: b.x, y: b.y, pocket, at: now }));
        world.bodies.forEach((b, i) => {
          if (b.on && (b.vx || b.vy)) trails[i].push([b.x, b.y]);
        });
      }
      if (!moving) stopped = now;
    };

    const piece = (b: { kind: Kind; x: number; y: number; r: number }, a: Art) => {
      const size = (b.r * 2) / 0.985;
      if (b.kind === "striker") ctx.drawImage(a.striker, b.x - size / 2, b.y - size / 2, size, size);
      else ctx.drawImage(a.coins, CELLS[b.kind] * CELL, 0, CELL, CELL, b.x - size / 2, b.y - size / 2, size, size);
    };

    const draw = (now: number) => {
      const W = canvas.width;
      const H = canvas.height;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, W, H);
      if (!art) return;
      const { size, cx, cy } = place();

      const glow = ctx.createRadialGradient(cx, cy, size * 0.2, cx, cy, size * 0.85);
      glow.addColorStop(0, "rgba(200,150,62,0.16)");
      glow.addColorStop(1, "rgba(200,150,62,0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, W, H);
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(art.board, cx - size / 2, cy - size / 2, size, size);
      ctx.fillStyle = "rgba(8,9,11,0.38)";
      ctx.fillRect(cx - size / 2, cy - size / 2, size, size);

      const k = size / SPAN;
      ctx.setTransform(k, 0, 0, k, cx, cy);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      const t = reduced ? Infinity : now - cycle;
      const fade = stopped && !reduced ? Math.max(0, 1 - (now - stopped - HOLD_MS) / FADE_MS) : 1;

      // The tested shots: one striker path each, appearing as they are tried, then all but the best fading.
      tested.forEach((s, i) => {
        const shown = t - (i * THINK_MS) / tested.length;
        if (shown < 0) return;
        const picked = t > THINK_MS;
        const isBest = s === best;
        let alpha = picked ? (isBest ? 0.85 : 0.1) : shown < 180 ? 0.95 : 0.4;
        if (t > THINK_MS + PICK_MS) alpha *= isBest ? 0.3 : 1;
        stroke(ctx, s.path, `rgba(236,203,134,${alpha * fade})`, isBest && picked ? 2.6 : shown < 180 ? 2.2 : 1.6);
      });

      // The best shot, played out: every piece's trail, the striker brightest.
      if (world && t > THINK_MS + PICK_MS) {
        ctx.globalAlpha = fade;
        world.bodies.forEach((b, i) => {
          if (b.kind === "striker") {
            ctx.shadowColor = "rgba(255,201,74,0.8)";
            ctx.shadowBlur = 10;
          }
          stroke(ctx, trails[i], TRAIL[b.kind], b.kind === "striker" ? 3.4 : 2.2);
          ctx.shadowBlur = 0;
        });
        ctx.globalAlpha = 1;
      }

      // Pieces dropping into pockets, then the pieces still on the board.
      for (const s of sinks) {
        const e = Math.min(1, (now - s.at) / SINK_MS) ** 2;
        if (e >= 1 && !reduced) continue;
        const [px, py] = POCKETS[s.pocket];
        ctx.save();
        ctx.beginPath();
        ctx.arc(px, py, POCKET_R, 0, Math.PI * 2);
        ctx.clip();
        piece({ kind: s.kind, x: s.x + (px - s.x) * e, y: s.y + (py - s.y) * e, r: 18 * (1 - 0.38 * e) }, art);
        ctx.restore();
      }
      const bodies: Body[] = world ? world.bodies.filter((b) => b.on) : rack(best?.x ?? 0).bodies;
      ctx.globalAlpha = 0.8;
      for (const b of bodies) {
        const s = b.r * 2 * 1.55;
        ctx.drawImage(art.coins, 3 * CELL, 0, CELL, CELL, b.x + 2.6 - s / 2, b.y + 4.2 - s / 2, s, s);
      }
      ctx.globalAlpha = 1;
      for (const b of bodies) piece(b, art);
    };

    const frame = (now: number) => {
      raf = 0;
      if (dead || !visible) return;
      step(now, (now - last) / 1000);
      last = now;
      draw(now);
      raf = requestAnimationFrame(frame);
    };
    const run = () => {
      if (reduced || raf || !visible || !best) return;
      last = performance.now();
      if (!world) start(last);
      raf = requestAnimationFrame(frame);
    };

    // When it comes near: fetch the table, test the shots a few at a time between frames, then begin.
    const prepare = () => {
      const image = (src: string) =>
        new Promise<HTMLImageElement>((done, fail) => {
          const img = new Image();
          img.decoding = "async";
          img.onload = () => done(img);
          img.onerror = fail;
          img.src = src;
        });
      const big = canvas.width > 1200;
      Promise.all([
        image(`${ART}/board-${TABLE.board}-${big ? 1440 : 960}.webp`),
        image(`${ART}/coins-${TABLE.coins}.webp`),
        image(`${ART}/striker-${TABLE.striker}.webp`),
      ])
        .then(([board, coins, striker]) => {
          if (dead) return;
          art = { board, coins, striker };
          let i = 0;
          const batch = () => {
            if (dead) return;
            for (const end = Math.min(shots.length, i + 5); i < end; i++) tested.push(test(shots[i]));
            if (i < shots.length) return void setTimeout(batch, 0);
            best = tested.reduce((a, b) => (b.score > a.score ? b : a));
            tested = [...tested];
            if (reduced) {
              // One still: the tested paths and the best shot run to its end.
              start(performance.now());
              const w = world as World | null;
              while (w && tick(w, (b, pocket) => sinks.push({ kind: b.kind, x: b.x, y: b.y, pocket, at: -1e9 }))) {
                w.bodies.forEach((b, j) => b.on && trails[j].push([b.x, b.y]));
              }
              stopped = 1;
              draw(performance.now());
              return;
            }
            run();
          };
          batch();
        })
        .catch(() => {});
    };

    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        prepare();
      },
      { rootMargin: "600px 0px" },
    );
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) run();
    });
    const sizes = new ResizeObserver(resize);
    near.observe(canvas);
    seen.observe(canvas);
    sizes.observe(canvas);
    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      near.disconnect();
      seen.disconnect();
      sizes.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label="Carrom Crest's physics at work: 25 break shots are tested, each striker path drawn as a faint gold line, then the shot that sinks the most is played out, every piece leaving a trail."
      className="absolute inset-0 h-full w-full"
    />
  );
}
