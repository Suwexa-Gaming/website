import Image from "next/image";
import Link from "next/link";
import { GameFilm } from "@/components/game/GameFilm";
import { StoreButton } from "@/components/game/StoreButton";
import { TrailerStage } from "@/components/game/TrailerStage";
import { Arrow, SectionLabel } from "@/components/ui/primitives";
import { games, statusLabel } from "@/content/games";

export function FeaturedGames() {
  const game = games[0];

  return (
    <section aria-labelledby="games-title" className="pb-[var(--section)]">
      <div className="shell">
        <SectionLabel index="02">Our games</SectionLabel>
      </div>

      {/* The title takes over the screen: its own art, its own atmosphere. */}
      <div className="relative isolate mt-10 flex flex-col justify-end overflow-clip md:mt-14 lg:min-h-[min(86svh,58rem)]">
        {/* The walk through the castle, from the game's own opening film. */}
        <GameFilm film={game.film} top />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink from-40% via-ink/55 via-65% to-ink/10 lg:from-0% lg:via-ink/40 lg:via-35% lg:to-ink/0" />
        <div className="absolute inset-0 -z-10 hidden bg-gradient-to-r from-ink/90 via-ink/45 via-45% to-ink/0 lg:block" />
        <div className="absolute inset-x-0 top-0 -z-10 h-32 bg-gradient-to-b from-ink to-transparent" />
        <div aria-hidden="true" className="grain -z-10" />

        <div className="shell pt-[105vw] pb-12 sm:pt-[78vw] md:pb-16 lg:pt-40">
          <p className="eyebrow text-gold">{statusLabel[game.status]}</p>
          <h2 id="games-title" className="mt-6">
            <Image
              src={game.logo.src}
              alt={game.title}
              width={game.logo.width}
              height={game.logo.height}
              sizes="(min-width: 768px) 400px, 62vw"
              className="h-auto w-[62vw] max-w-[400px] drop-shadow-[0_10px_28px_rgba(0,0,0,0.65)]"
            />
          </h2>
          <p className="lede mt-7 max-w-2xl text-bone/85">{game.summary}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={`/games/${game.slug}`} className="btn btn-primary">
              Discover the game <Arrow />
            </Link>
            {game.trailer ? (
              <a href="#trailer" className="btn btn-ghost backdrop-blur-sm">
                Watch the trailer
              </a>
            ) : null}
            <StoreButton game={game} />
          </div>
        </div>
      </div>

      <dl className="shell grid grid-cols-2 gap-x-6 gap-y-6 border-b border-line py-8 md:grid-cols-6">
        {game.facts.map((fact) => (
          <div key={fact.label}>
            <dt className="eyebrow text-[0.62rem] text-ash">{fact.label}</dt>
            <dd className="mt-1.5 text-sm font-medium">{fact.value}</dd>
          </div>
        ))}
      </dl>

      {game.trailer ? (
        <div className="shell isolate mt-14 md:mt-20" data-reveal>
          <TrailerStage title={game.title} trailer={game.trailer} />
        </div>
      ) : null}

      <div className="shell mt-16 flex flex-col justify-between gap-6 border-t border-line pt-8 md:mt-24 md:flex-row md:items-center">
        <p className="voice text-2xl text-ash md:text-3xl">
          One title today. <span className="text-bone">The shelf is built for more.</span>
        </p>
        <Link href="/games" className="btn btn-ghost self-start md:self-auto">
          All games <Arrow />
        </Link>
      </div>
    </section>
  );
}
