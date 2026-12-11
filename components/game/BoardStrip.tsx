"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Phone } from "@/components/ui/Phone";

type Board = { name: string; src: string; alt: string };

type Props = {
  boards: Board[];
  /** What the pictures are, in a few words, shown beside the pause button. */
  label: string;
};

/**
 * A row of phones that slides slowly past, one board on each. The row is drawn twice, end to end,
 * so it never runs out; the second copy is hidden from screen readers. It stops while a pointer is
 * on it, while anything in it has focus, while it is off screen, and when paused. With reduced
 * motion it holds still and can be scrolled sideways instead (see .board-strip in globals.css).
 */
export function BoardStrip({ boards, label }: Props) {
  const strip = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const element = strip.current;
    if (!element) return;
    const seen = new IntersectionObserver(([entry]) => {
      element.dataset.away = entry.isIntersecting ? "false" : "true";
    });
    seen.observe(element);
    return () => seen.disconnect();
  }, []);

  return (
    <div>
      {/* Focusable, so that with reduced motion, where it scrolls sideways, a keyboard can scroll it too. */}
      <div
        ref={strip}
        role="region"
        aria-label="Boards from the game"
        tabIndex={0}
        className="board-strip"
        data-paused={paused}
        data-away="true"
      >
        <ul className="board-strip-track">
          {[false, true].map((copy) =>
            boards.map((board) => (
              <li key={`${board.name}${copy ? "-again" : ""}`} className="board-strip-item" aria-hidden={copy || undefined}>
                <Phone>
                  <Image src={board.src} alt={copy ? "" : board.alt} fill sizes="(min-width: 768px) 15rem, 10rem" className="object-cover" />
                </Phone>
                <p className="eyebrow mt-5 whitespace-nowrap text-center text-[0.6rem] text-bone/75 md:mt-6">{board.name}</p>
              </li>
            )),
          )}
        </ul>
      </div>
      <div className="shell mt-4 flex items-center justify-between gap-6 md:mt-6">
        <p className="eyebrow text-[0.56rem] text-bone/60 md:text-[0.6rem]">{label}</p>
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-label={paused ? "Play the boards" : "Pause the boards"}
          className="grid h-8 w-8 shrink-0 place-items-center text-bone/70 transition-colors hover:text-gold motion-reduce:hidden"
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
      </div>
    </div>
  );
}
