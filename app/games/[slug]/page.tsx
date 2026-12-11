import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GameFilm } from "@/components/game/GameFilm";
import { Lands } from "@/components/game/Lands";
import { ScreenRail } from "@/components/game/ScreenRail";
import { StoreButton } from "@/components/game/StoreButton";
import { StrikeVideo } from "@/components/game/StrikeVideo";
import { TrailerStage } from "@/components/game/TrailerStage";
import { TableAct } from "@/components/sections/TableAct";
import { Arrow, SectionLabel } from "@/components/ui/primitives";
import { games, getGame, statusLabel } from "@/content/games";
import { site } from "@/content/site";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return games.map((game) => ({ slug: game.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const game = getGame((await params).slug);
  if (!game) return {};
  const path = `/games/${game.slug}`;
  const image = game.share
    ? { url: game.share.src, width: 1200, height: 630, alt: game.share.alt }
    : { url: game.keyArt.src, width: game.keyArt.width, height: game.keyArt.height, alt: game.keyArt.alt };
  return {
    title: game.title,
    description: game.summary,
    alternates: { canonical: path },
    openGraph: { title: `${game.title} | ${site.name}`, description: game.summary, url: path, images: [image] },
    twitter: { card: "summary_large_image", title: `${game.title} | ${site.name}`, description: game.summary, images: [image] },
  };
}

export default async function GamePage({ params }: Props) {
  const game = getGame((await params).slug);
  if (!game) notFound();

  const structured = {
    "@context": "https://schema.org",
    "@type": "VideoGame",
    name: game.title,
    description: game.summary,
    url: `${site.url}/games/${game.slug}`,
    image: `${site.url}${game.keyArt.src}`,
    genre: "Board game",
    gamePlatform: game.platforms,
    applicationCategory: "Game",
    operatingSystem: game.platforms.join(", "),
    publisher: { "@type": "Organization", name: site.name, url: site.url },
    ...(game.trailer
      ? {
          trailer: {
            "@type": "VideoObject",
            name: `${game.title} trailer`,
            description: `The official trailer for ${game.title}: ${game.subtitle}.`,
            thumbnailUrl: `${site.url}${game.trailer.poster}`,
            contentUrl: `${site.url}${game.trailer.full1080}`,
            uploadDate: game.trailer.uploadDate,
            duration: game.trailer.isoDuration,
          },
        }
      : {}),
    ...(game.store.url ? { installUrl: game.store.url, sameAs: [game.store.url] } : {}),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structured).replace(/</g, "\\u003c") }} />

      <header className="relative isolate flex min-h-[min(100svh,64rem)] flex-col justify-end overflow-hidden">
        <GameFilm film={game.film} />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/50 to-ink/10" />
        <div className="absolute inset-0 -z-10 hidden bg-gradient-to-r from-ink/85 via-ink/35 via-45% to-ink/0 lg:block" />
        <div className="absolute inset-x-0 top-0 -z-10 h-40 bg-gradient-to-b from-ink to-transparent" />
        <div aria-hidden="true" className="grain -z-10" />
        <div className="shell pt-40 pb-12 md:pb-16">
          <p className="eyebrow rise text-gold">{statusLabel[game.status]}</p>
          <h1 className="rise mt-5" style={{ "--d": "100ms" } as React.CSSProperties}>
            <Image src={game.logo.src} alt={game.title} width={game.logo.width} height={game.logo.height} priority fetchPriority="high" sizes="(min-width: 768px) 460px, 70vw" className="h-auto w-[70vw] max-w-[460px] drop-shadow-[0_10px_28px_rgba(0,0,0,0.65)]" />
          </h1>
          <div className="rise mt-10 flex flex-wrap gap-3" style={{ "--d": "200ms" } as React.CSSProperties}>
            {game.trailer ? (
              <a href="#trailer" className="btn btn-primary">
                Watch the trailer <Arrow />
              </a>
            ) : null}
            <StoreButton game={game} />
          </div>
        </div>
      </header>

      <dl className="shell grid grid-cols-2 gap-x-6 gap-y-6 border-b border-line py-8 md:grid-cols-6">
        {game.facts.map((fact) => (
          <div key={fact.label}>
            <dt className="eyebrow text-[0.62rem] text-ash">{fact.label}</dt>
            <dd className="mt-1.5 text-sm font-medium">{fact.value}</dd>
          </div>
        ))}
      </dl>

      {game.trailer ? (
        <section aria-label="Trailer" className="shell isolate pt-14 md:pt-20" data-reveal>
          <TrailerStage title={game.title} trailer={game.trailer} />
        </section>
      ) : null}

      <section aria-label="About the game" className="section shell grid gap-10 lg:grid-cols-12 lg:gap-6">
        <p className="voice text-[2.1rem] text-bone md:text-[3.1rem] lg:col-span-6" data-reveal>
          {game.summary}
        </p>
        <div className="space-y-5 lg:col-span-5 lg:col-start-8" data-reveal>
          {game.description.map((paragraph) => (
            <p key={paragraph} className="lede">
              {paragraph}
            </p>
          ))}
        </div>
      </section>

      <section aria-labelledby="screens-title" className="pb-[var(--section)]">
        <div className="shell">
          <SectionLabel>From the game</SectionLabel>
          <h2 id="screens-title" className="sr-only">
            Screens from the game
          </h2>
        </div>
        <div className="mt-10" data-reveal>
          <ScreenRail screens={game.screens} />
        </div>
      </section>

      {game.lands ? (
        <section aria-labelledby="lands-title" className="bg-ink-2 pb-[var(--section)]">
          <div className="shell pt-[var(--section)]">
            <SectionLabel>The world</SectionLabel>
            <h2 id="lands-title" className="display display-lg mt-10" data-reveal>
              Twenty-one lands. One road.
            </h2>
            <p className="lede mt-6 max-w-xl" data-reveal>
              Four of them, from the game.
            </p>
          </div>
          <div className="mt-12 md:mt-16">
            <Lands lands={game.lands} />
          </div>
        </section>
      ) : null}

      {game.tables ? (
        <TableAct
          game={game}
          id="tables-title"
          eyebrow="The tables"
          title="Pick your table."
          lede={`Five of the boards in ${game.title}. Board, frame, coins and striker are each chosen on their own. Sakura and Pharaoh Gold are won on the World Tour.`}
          cta={null}
        />
      ) : null}

      <section aria-labelledby="features-title" className="section shell">
        <SectionLabel>In the game</SectionLabel>
        <h2 id="features-title" className="sr-only">
          Features
        </h2>
        {/* A group with a strike sits beside it, alternating sides; a group without one spans the row. */}
        <div className="mt-10 space-y-20 md:mt-14 md:space-y-32">
          {game.features.map((group, i) => {
            const words = (
              <>
                <h3 className="display display-md">{group.title}</h3>
                <ul className="mt-6 space-y-4">
                  {group.items.map((item) => (
                    <li key={item} className="border-t border-line pt-4 font-text text-[1.02rem] leading-normal text-ash">
                      {item}
                    </li>
                  ))}
                </ul>
              </>
            );
            if (!group.strike) {
              return (
                <div key={group.title} className="grid gap-8 border-t border-line pt-12 md:grid-cols-12 md:gap-6" data-reveal>
                  <h3 className="display display-md md:col-span-4">{group.title}</h3>
                  <ul className="grid gap-4 md:col-span-8 md:grid-cols-3 md:gap-6">
                    {group.items.map((item) => (
                      <li key={item} className="border-t border-line pt-4 font-text text-[1.02rem] leading-normal text-ash">
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            }
            const flip = i % 2 === 1;
            return (
              <div key={group.title} className="grid items-center gap-8 md:grid-cols-12 md:gap-6">
                <div className={`md:col-span-7 ${flip ? "md:order-2 md:col-start-6" : ""}`} data-reveal="image">
                  <StrikeVideo {...group.strike} />
                </div>
                <div className={`md:col-span-4 ${flip ? "md:order-1 md:col-start-1" : "md:col-start-9"}`} data-reveal>
                  {words}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-20 flex flex-col justify-between gap-6 border-t border-line pt-8 md:flex-row md:items-center">
          <StoreButton game={game} />
          <div className="flex flex-wrap gap-x-8 gap-y-3 text-sm">
            {game.privacyUrl ? (
              <Link href={game.privacyUrl} className="link-line inline-block py-1 text-ash">
                {game.title} privacy policy
              </Link>
            ) : null}
            <Link href="/contact" className="link-line inline-block py-1 text-ash">
              Support
            </Link>
            <Link href="/games" className="inline-flex items-center gap-3 py-1 font-medium">
              All games <Arrow />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
