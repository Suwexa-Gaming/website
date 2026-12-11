import { LoopVideo } from "@/components/ui/LoopVideo";
import type { GameFilm as Film } from "@/content/games";

/**
 * A game's own film playing silently behind a block: the tall cut on phones and tablets, a wide band of it on
 * larger screens. Only the one on screen ever loads. `top` keeps the tall cut at its own shape at the top of
 * the block, for blocks taller than the film; otherwise both fill the block.
 */
export function GameFilm({ film, top = false }: { film: Film; top?: boolean }) {
  return (
    <>
      <div className={`absolute -z-10 lg:hidden ${top ? "inset-x-0 top-0 aspect-[9/16] sm:aspect-[4/5]" : "inset-0"}`}>
        <LoopVideo src={film.tall} srcSmall={film.tallSmall} poster={film.posterTall} className="object-[center_30%]" />
      </div>
      <div className="absolute inset-0 -z-10 hidden lg:block">
        <LoopVideo src={film.wide} srcSmall={film.wide} poster={film.posterWide} />
      </div>
    </>
  );
}
