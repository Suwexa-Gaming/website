import Link from "next/link";
import { BoardReel } from "@/components/game/BoardReel";
import { Arrow } from "@/components/ui/primitives";
import { games, type Game } from "@/content/games";

type Props = {
  game?: Game;
  /** The heading's id, unique on its page. */
  id?: string;
  eyebrow?: string;
  title?: string;
  lede?: string;
  /** A button under the words; null for none. */
  cta?: { href: string; label: string } | null;
};

/**
 * A full-screen act over the game's own board footage: one camera turning slowly while the board
 * changes under it. The words sit in shade on the left (below, on phones). The home page uses it
 * straight after the hero; the game page uses it with its own words.
 */
export function TableAct({
  game = games[0],
  id = "table-title",
  eyebrow = "The table",
  title = "Every strike is real physics.",
  lede = "Every coin slides, collides and rebounds under simulated physics, with no canned animations standing in for the real thing.",
  cta = { href: "/games/carrom-crest", label: "Explore Carrom Crest" },
}: Props) {
  const tables = game.tables;
  if (!tables) return null;

  return (
    <section aria-labelledby={id} className="relative isolate overflow-hidden" data-reveal="scene">
      <BoardReel
        {...tables.reel}
        boards={tables.boards}
        label="Footage from the game"
        shade={
          <>
            {/* Shade for the words, then a soft vignette, then the page's ink at the top and bottom edges. */}
            <div className="absolute inset-0 bg-gradient-to-t from-ink from-20% via-ink/85 via-55% to-ink/20 to-90% md:bg-gradient-to-r md:from-ink/80 md:from-0% md:via-ink/45 md:via-40% md:to-transparent md:to-70%" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_50%,rgb(8_9_11/0.6)_100%)]" />
            <div className="absolute inset-0 bg-[linear-gradient(to_bottom,var(--color-ink),transparent_16%,transparent_84%,var(--color-ink))]" />
          </>
        }
      />

      <div className="text-lift shell flex min-h-[92svh] flex-col justify-end pt-48 pb-36 md:min-h-svh md:justify-center md:py-32">
        <p className="eyebrow text-gold">{eyebrow}</p>
        <h2 id={id} className="display display-lg mt-6 max-w-[11ch]">
          {title}
        </h2>
        <p className="lede mt-6 max-w-md text-bone/80">{lede}</p>
        {cta ? (
          <Link href={cta.href} className="btn btn-ghost mt-10 self-start">
            {cta.label} <Arrow />
          </Link>
        ) : null}
      </div>
    </section>
  );
}
