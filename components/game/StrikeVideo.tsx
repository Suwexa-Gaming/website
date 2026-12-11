"use client";

import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

type Props = {
  /** The clip for wide screens, and a lighter one for phones and slower connections. */
  src: string;
  srcSmall: string;
  /** The clip's first frame. */
  poster: string;
  /** What happens in the clip, for screen readers. */
  alt: string;
  /** The board in the clip, for the caption. */
  board: string;
};

type Connection = { saveData?: boolean; effectiveType?: string };
const connection = () => (navigator as Navigator & { connection?: Connection }).connection;
const REDUCED = "(prefers-reduced-motion: reduce)";

/** No autoplay for reduced motion, or on a very slow or data-saving connection: a play button instead. */
function useAsk() {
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

const pick = (src: string, srcSmall: string) =>
  connection()?.effectiveType === "3g" || window.matchMedia("(max-width: 900px)").matches ? srcSmall : src;

/**
 * One strike, recorded in the game. It plays once when half of it is on screen, then holds on its
 * last frame; the corner button plays it again. It pauses if scrolled away mid-strike and carries
 * on when it comes back.
 */
export function StrikeVideo({ src, srcSmall, poster, alt, board }: Props) {
  const video = useRef<HTMLVideoElement>(null);
  const ask = useAsk();
  const [shown, setShown] = useState(false);
  const [ended, setEnded] = useState(false);
  const done = useRef(false);

  useEffect(() => {
    const element = video.current;
    if (!element || ask) return;
    let loaded = false;
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || loaded) return;
        loaded = true;
        element.src = pick(src, srcSmall);
        near.disconnect();
      },
      { rootMargin: "400px 0px" },
    );
    const half = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !done.current) element.play().catch(() => {});
        else if (!entry.isIntersecting) element.pause();
      },
      { threshold: 0.5 },
    );
    near.observe(element);
    half.observe(element);
    return () => {
      near.disconnect();
      half.disconnect();
      element.pause();
    };
  }, [ask, src, srcSmall]);

  const replay = () => {
    const element = video.current;
    if (!element) return;
    if (!element.currentSrc) element.src = pick(src, srcSmall);
    done.current = false;
    setEnded(false);
    element.currentTime = 0;
    element.play().catch(() => {});
  };

  const started = shown || ended;

  return (
    <figure>
      <div className="relative aspect-[4/5] overflow-hidden bg-ink-2 md:aspect-video">
        <Image src={poster} alt={alt} fill sizes="(min-width: 768px) 58vw, 100vw" className="object-cover object-[60%_50%] md:object-center" />
        <video
          ref={video}
          muted
          playsInline
          preload="none"
          aria-hidden="true"
          tabIndex={-1}
          onPlaying={() => setShown(true)}
          onEnded={() => {
            done.current = true;
            setEnded(true);
          }}
          className={`absolute inset-0 h-full w-full object-cover object-[60%_50%] transition-opacity duration-700 md:object-center ${
            shown ? "opacity-100" : "opacity-0"
          }`}
        />
        {ended || (ask && !started) ? (
          <button
            type="button"
            onClick={replay}
            aria-label={ended ? `Play the ${board} strike again` : `Play the ${board} strike`}
            className="absolute right-4 bottom-4 grid h-11 w-11 place-items-center rounded-full bg-ink/70 text-bone backdrop-blur-sm transition-colors hover:text-gold"
          >
            {ended ? (
              <svg viewBox="0 0 16 16" aria-hidden="true" className="h-4 w-4 fill-none stroke-current stroke-[1.6]">
                <path d="M3 8a5 5 0 1 0 1.6-3.7" strokeLinecap="round" />
                <path d="M3 2.5v2.8h2.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            ) : (
              <svg viewBox="0 0 12 12" aria-hidden="true" className="ml-0.5 h-3.5 w-3.5 fill-current">
                <path d="M2.5 1.5v9l8-4.5z" />
              </svg>
            )}
          </button>
        ) : null}
      </div>
      <figcaption className="eyebrow mt-4 text-[0.6rem] text-ash">
        {board} board <span className="text-gold">·</span> footage from the game
      </figcaption>
    </figure>
  );
}
