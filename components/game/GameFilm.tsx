"use client";

import Image from "next/image";
import { useRef } from "react";
import { LoopVideo } from "@/components/ui/LoopVideo";
import type { GameFilm as Film } from "@/content/games";

/**
 * A game's own film playing silently behind a block. Phones and tablets get it across the block. Larger
 * screens get the whole film at its own shape, never enlarged, in a soft-edged panel on the right, with a
 * blurred glow of the same frames filling the rest. Only the one on screen ever loads. `top` keeps the film
 * at its own shape at the top of the block on phones, for blocks taller than the film.
 */
export function GameFilm({ film, top = false }: { film: Film; top?: boolean }) {
  const glow = useRef<HTMLCanvasElement>(null);

  return (
    <>
      <div className={`absolute -z-10 lg:hidden ${top ? "inset-x-0 top-0 aspect-[9/16] sm:aspect-[4/5]" : "inset-0"}`}>
        <LoopVideo src={film.tall} srcSmall={film.tallSmall} poster={film.poster} className="object-[center_30%]" />
      </div>
      <div className="absolute inset-0 -z-10 hidden overflow-hidden lg:block">
        <Image src={film.poster} alt="" fill sizes="20vw" className="scale-110 object-cover opacity-45 blur-3xl" />
        <canvas ref={glow} width={32} height={18} aria-hidden="true" className="absolute inset-0 h-full w-full scale-110 opacity-55 blur-3xl" />
        <div className="film-panel absolute inset-y-0 right-[6%] aspect-[9/16]">
          <LoopVideo src={film.tall} srcSmall={film.tallSmall} poster={film.poster} sizes="(min-width: 1024px) 34rem, 0px" glow={glow} />
        </div>
      </div>
    </>
  );
}
