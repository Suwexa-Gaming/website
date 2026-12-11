import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { GameFilm } from "@/components/game/GameFilm";
import { Arrow, PageHeader, SectionLabel } from "@/components/ui/primitives";
import { games, genreSpace, statusLabel } from "@/content/games";

export const metadata: Metadata = {
  title: "Our Games",
  description: "The games of Suwexa Gaming, an independent studio. Starting with Carrom Crest, carrom with real physics and a story of its own.",
  alternates: { canonical: "/games" },
};

export default function GamesPage() {
  return (
    <>
      <PageHeader label="Our games" title="The shelf.">
        A small shelf, on purpose. We would rather show one game we are proud of than a list we are not.
      </PageHeader>

      <div className="shell space-y-6">
        {games.map((game) => (
          <Link key={game.slug} href={`/games/${game.slug}`} className="group relative isolate flex min-h-[min(70svh,44rem)] flex-col justify-end overflow-hidden">
            <div className="absolute inset-0 -z-10 transition-transform duration-[1.6s] ease-cinema group-hover:scale-[1.03]">
              <GameFilm film={game.film} />
            </div>
            <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink from-10% via-ink/55 via-45% to-transparent" />
            <div className="text-lift flex flex-col justify-between gap-6 p-6 md:flex-row md:items-end md:p-10">
              <div>
                <p className="eyebrow text-gold">{statusLabel[game.status]}</p>
                <h2 className="mt-5">
                  <Image
                    src={game.logo.src}
                    alt={game.title}
                    width={game.logo.width}
                    height={game.logo.height}
                    sizes="(min-width: 768px) 360px, 60vw"
                    className="h-auto w-[60vw] max-w-[360px] drop-shadow-[0_10px_28px_rgba(0,0,0,0.65)]"
                  />
                </h2>
                <p className="lede-sm mt-5 text-bone/80">
                  {game.genre} · {game.platforms.join(", ")}
                </p>
              </div>
              <span className="btn btn-ghost self-start backdrop-blur-sm md:self-auto">
                View game <Arrow />
              </span>
            </div>
          </Link>
        ))}
      </div>

      <section aria-labelledby="ahead-title" className="section shell">
        <SectionLabel>What interests us next</SectionLabel>
        <h2 id="ahead-title" className="display display-lg mt-10 max-w-[16ch]" data-reveal>
          Spaces we want to explore.
        </h2>
        <p className="lede mt-6 max-w-xl" data-reveal>
          These are interests, not announcements. When a new game is real, it will appear on this page with its status
          stated plainly.
        </p>
        <ul className="mt-12 grid border-t border-line sm:grid-cols-2 lg:grid-cols-4" data-reveal>
          {genreSpace.map((genre) => (
            <li key={genre.name} className="border-b border-line py-7 sm:pr-6 lg:border-r lg:pl-6 lg:first:pl-0 lg:last:border-r-0">
              <p className="display display-md">{genre.name}</p>
              <p className="voice voice-s mt-3 text-ash">{genre.note}</p>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
