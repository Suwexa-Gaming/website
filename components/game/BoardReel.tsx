"use client";

import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

type Board = { name: string; frame: string; poster: string };

type Props = {
  /** The reel for wide screens, and a lighter one for phones and slower connections. */
  src: string;
  srcSmall: string;
  /** The reel's first frame, shown until it plays. */
  poster: string;
  /** Seconds each board holds in the reel, dissolve included. */
  slot: number;
  boards: Board[];
  /** Shade layers drawn over the picture, under the words. */
  shade?: React.ReactNode;
  /** What the footage is, in a few words, shown beside the controls. */
  label: string;
};

/** Each dissolve lasts this long and ends where the next board's slot begins. */
const DISSOLVE = 1.2;

type Connection = { saveData?: boolean; effectiveType?: string };
const connection = () => (navigator as Navigator & { connection?: Connection }).connection;
const REDUCED = "(prefers-reduced-motion: reduce)";

/** Stills instead of the reel: for reduced motion, and on a very slow or data-saving connection. */
function useStill() {
  return useSyncExternalStore(
    (notify) => {
      const query = window.matchMedia(REDUCED);
      query.addEventListener("change", notify);
      return () => query.removeEventListener("change", notify);
    },
    () => window.matchMedia(REDUCED).matches || !!connection()?.saveData || /(^|-)2g$/.test(connection()?.effectiveType ?? ""),
    () => false,
  );
}

/**
 * Five boards under one turning camera. The reel is a single video, so the boards stay in step and
 * only one stream loads. The caption and the thin lines follow the video's own clock; a line jumps
 * to its board, and the pause button stops everything. With reduced motion, or on a very slow
 * connection, it shows still pictures instead, and the lines switch between them.
 */
export function BoardReel({ src, srcSmall, poster, slot, boards, shade, label }: Props) {
  const video = useRef<HTMLVideoElement>(null);
  const fills = useRef<(HTMLSpanElement | null)[]>([]);
  const still = useStill();
  const [playing, setPlaying] = useState(false);
  const [paused, setPaused] = useState(false);
  const [index, setIndex] = useState(0);
  const pausedRef = useRef(false);
  const visible = useRef(false);

  useEffect(() => {
    const element = video.current;
    if (!element || still) return;
    const small = connection()?.effectiveType === "3g" || window.matchMedia("(max-width: 900px)").matches;

    // The reel can sit right under the hero, so it also waits for the page to finish loading:
    // starting a video costs the main thread, and the first screen comes first.
    let loaded = false;
    let ready = document.readyState === "complete";
    let close = false;
    const start = () => {
      if (loaded || !ready || !close) return;
      loaded = true;
      element.src = small ? srcSmall : src;
      near.disconnect();
      if (visible.current && !pausedRef.current) element.play().catch(() => {});
    };
    const onLoad = () => {
      ready = true;
      start();
    };
    if (!ready) window.addEventListener("load", onLoad, { once: true });
    const near = new IntersectionObserver(
      ([entry]) => {
        close = entry.isIntersecting;
        start();
      },
      { rootMargin: "600px 0px" },
    );
    const seen = new IntersectionObserver(([entry]) => {
      visible.current = entry.isIntersecting;
      if (entry.isIntersecting && !pausedRef.current) element.play().catch(() => {});
      else element.pause();
    });
    near.observe(element);
    seen.observe(element);

    // Follow the video's clock: the caption changes halfway through each dissolve.
    let frame = 0;
    let shown = 0;
    const tick = () => {
      frame = requestAnimationFrame(tick);
      if (!visible.current) return;
      const t = element.currentTime + DISSOLVE / 2;
      const current = Math.floor(t / slot) % boards.length;
      const share = (t % slot) / slot;
      if (current !== shown) {
        shown = current;
        setIndex(current);
      }
      fills.current.forEach((fill, k) => {
        // The CSS `scale` property, so it overrides the class that keeps the lines empty before this runs.
        if (fill) fill.style.scale = `${k === current ? share : 0} 1`;
      });
    };
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("load", onLoad);
      near.disconnect();
      seen.disconnect();
      element.pause();
    };
  }, [still, src, srcSmall, slot, boards.length]);

  const show = (k: number) => {
    setIndex(k);
    const element = video.current;
    if (still || !element) return;
    // A board's slot begins as its dissolve ends, so it is fully on screen.
    element.currentTime = k * slot + 0.05;
  };

  const toggle = () => {
    const element = video.current;
    const next = !paused;
    pausedRef.current = next;
    setPaused(next);
    if (!element) return;
    if (next) element.pause();
    else if (visible.current) element.play().catch(() => {});
  };

  const board = boards[index];

  return (
    <>
      <div className="scene-media absolute inset-0 -z-10">
        {still ? (
          boards.map((b, k) => (
            <Image
              key={b.name}
              src={b.poster}
              alt=""
              fill
              sizes="100vw"
              className={`object-cover transition-opacity duration-700 ${k === index ? "opacity-100" : "opacity-0"}`}
            />
          ))
        ) : (
          <Image src={poster} alt="" fill sizes="100vw" className="object-cover" />
        )}
        <video
          ref={video}
          muted
          loop
          playsInline
          preload="none"
          aria-hidden="true"
          tabIndex={-1}
          onPlaying={() => setPlaying(true)}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${
            playing && !still ? "opacity-100" : "opacity-0"
          }`}
        />
        {shade}
        <div aria-hidden="true" className="grain" />
      </div>

      <div className="absolute inset-x-0 bottom-0">
        <div className="shell flex items-end justify-between gap-6 pb-5 md:pb-8">
          <p className="eyebrow hidden text-[0.6rem] text-bone/50 md:block">{label}</p>
          <div className="flex w-full flex-col gap-2 md:w-auto md:items-end">
            <p key={board.name} className="caption-in eyebrow text-[0.62rem] text-bone/85">
              {board.name} <span className="text-gold">·</span> {board.frame}
            </p>
            <div className="flex items-center justify-between gap-4 md:justify-end">
              <div role="group" aria-label="Boards" className="flex flex-1 gap-2 md:flex-none">
                {boards.map((b, k) => (
                  <button
                    key={b.name}
                    type="button"
                    onClick={() => show(k)}
                    aria-label={`Show the ${b.name} board`}
                    aria-pressed={k === index}
                    className="group relative h-8 flex-1 md:w-14 md:flex-none"
                  >
                    <span className="absolute inset-x-0 top-1/2 h-px bg-bone/25 transition-colors group-hover:bg-bone/60" />
                    <span
                      ref={(node) => {
                        fills.current[k] = node;
                      }}
                      className={`absolute inset-x-0 top-1/2 h-px origin-left bg-gold ${still && k === index ? "" : "scale-x-0"}`}
                    />
                  </button>
                ))}
              </div>
              {still ? null : (
                <button
                  type="button"
                  onClick={toggle}
                  aria-label={paused ? "Play the boards" : "Pause the boards"}
                  className="grid h-8 w-8 shrink-0 place-items-center text-bone/70 transition-colors hover:text-gold"
                >
                  {paused ? (
                    <svg viewBox="0 0 12 12" aria-hidden="true" className="h-3 w-3 fill-current">
                      <path d="M2.5 1.5v9l8-4.5z" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 12 12" aria-hidden="true" className="h-3 w-3 fill-current">
                      <path d="M2.5 1.5h2.5v9H2.5zM7 1.5h2.5v9H7z" />
                    </svg>
                  )}
                </button>
              )}
            </div>
            <p className="eyebrow text-[0.56rem] text-bone/60 md:hidden">{label}</p>
          </div>
        </div>
      </div>
    </>
  );
}
