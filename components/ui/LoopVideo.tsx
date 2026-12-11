"use client";

import Image from "next/image";
import { type RefObject, useEffect, useRef, useState } from "react";

type Props = {
  /** The full-size loop, for wide screens on a good connection. */
  src: string;
  /** A lighter loop, for phones and slower connections. */
  srcSmall: string;
  /** The still shown first, and the only thing shown with reduced motion or on a very slow connection. */
  poster: string;
  /** How wide the poster shows, for picking its size. Full width unless given. */
  sizes?: string;
  className?: string;
  /** A small canvas to paint the playing frames into, about a dozen times a second, for a soft glow around the video. */
  glow?: RefObject<HTMLCanvasElement | null>;
};

/**
 * A silent background loop that loads only when it comes near the screen, plays only while it can
 * be seen, and never plays for visitors who ask for reduced motion.
 */
export function LoopVideo({ src, srcSmall, poster, sizes = "100vw", className = "", glow }: Props) {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const element = video.current;
    if (!element) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    if (connection?.saveData || /(^|-)2g$/.test(connection?.effectiveType ?? "")) return;
    const small = connection?.effectiveType === "3g" || window.matchMedia("(max-width: 900px)").matches;

    let loaded = false;
    let visible = false;
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || loaded) return;
        loaded = true;
        element.src = small ? srcSmall : src;
        // Arriving straight on it (a link or a jump) can see it before it has a source.
        if (visible) element.play().catch(() => {});
        near.disconnect();
      },
      { rootMargin: "600px 0px" },
    );
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (entry.isIntersecting) element.play().catch(() => {});
      else element.pause();
    });
    near.observe(element);
    seen.observe(element);

    // The glow: the middle of each frame, painted small; the page blurs and stretches it.
    let frame = 0;
    let last = 0;
    const paint = (time: number) => {
      frame = requestAnimationFrame(paint);
      const canvas = glow?.current;
      if (!canvas || time - last < 80 || element.readyState < 2) return;
      last = time;
      const band = (element.videoWidth * canvas.height) / canvas.width;
      canvas.getContext("2d")?.drawImage(element, 0, (element.videoHeight - band) / 2, element.videoWidth, band, 0, 0, canvas.width, canvas.height);
    };
    const start = () => {
      cancelAnimationFrame(frame);
      if (glow) frame = requestAnimationFrame(paint);
    };
    const stop = () => cancelAnimationFrame(frame);
    element.addEventListener("playing", start);
    element.addEventListener("pause", stop);

    return () => {
      near.disconnect();
      seen.disconnect();
      stop();
      element.removeEventListener("playing", start);
      element.removeEventListener("pause", stop);
    };
  }, [src, srcSmall, glow]);

  return (
    <>
      <Image src={poster} alt="" fill sizes={sizes} className={`object-cover ${className}`} />
      <video
        ref={video}
        muted
        loop
        playsInline
        preload="none"
        aria-hidden="true"
        tabIndex={-1}
        onPlaying={() => setPlaying(true)}
        className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${playing ? "opacity-100" : "opacity-0"} ${className}`}
      />
    </>
  );
}
