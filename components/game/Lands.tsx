import Image from "next/image";
import type { Game } from "@/content/games";

type Land = NonNullable<Game["lands"]>[number];

/**
 * The picture sits in a box a little wider than its frame, so it can drift sideways as the page
 * scrolls (see .land-drift). Without scroll timelines, or with reduced motion, it stays centred.
 */
function Drift({ land, sizes }: { land: Land; sizes: string }) {
  return (
    <div className="land-drift absolute inset-y-0 -left-[6%] -z-10 w-[112%]">
      <Image src={land.src} alt={land.alt} fill sizes={sizes} className="object-cover" />
    </div>
  );
}

function Words({ land, size }: { land: Land; size: "lg" | "md" }) {
  return (
    <>
      {land.region ? <span className="eyebrow block text-gold">{land.region}</span> : null}
      <span className={`display mt-2 block ${size === "lg" ? "display-h3" : "display-md"}`}>{land.name}</span>
      {land.place ? (
        <span className={`voice mt-2 block text-bone ${size === "lg" ? "text-xl md:text-2xl" : "text-xl"}`}>{land.place}</span>
      ) : null}
      {land.line ? <span className="lede mt-1 block max-w-md !text-[1rem] text-bone/75">{land.line}</span> : null}
    </>
  );
}

/** One land across the whole screen. On phones the words sit under the picture; from tablets up they sit on it. */
function Wide({ land, className = "" }: { land: Land; className?: string }) {
  return (
    <figure className={`relative ${className}`} data-reveal="image">
      <div
        className="letterbox relative isolate aspect-square w-full overflow-clip md:aspect-video md:max-h-[92svh]"
        style={{ "--letterbox": "var(--color-ink-2)" } as React.CSSProperties}
      >
        <Drift land={land} sizes="100vw" />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 hidden bg-gradient-to-t from-ink via-ink/60 via-25% to-transparent to-55% md:block"
        />
        <div aria-hidden="true" className="grain -z-10" />
      </div>
      <figcaption className="shell mt-6 md:absolute md:inset-x-0 md:bottom-0 md:mt-0 md:pb-12">
        <Words land={land} size="lg" />
      </figcaption>
    </figure>
  );
}

/**
 * A game's places: the first one across the whole screen, the middle ones in a grid with words
 * below. With four or more, the last one closes across the whole screen too.
 */
export function Lands({ lands }: { lands: Land[] }) {
  const [lead, ...others] = lands;
  const close = others.length >= 3 ? others[others.length - 1] : undefined;
  const rest = close ? others.slice(0, -1) : others;
  return (
    <>
      <Wide land={lead} />

      {rest.length ? (
        <div className="shell mt-12 grid gap-x-6 gap-y-14 md:mt-16 md:grid-cols-2">
          {rest.map((land) => (
            <figure key={land.name} data-reveal>
              <div className="relative isolate aspect-square overflow-clip">
                <Drift land={land} sizes="(min-width: 768px) 50vw, 100vw" />
              </div>
              <figcaption className="mt-6">
                <Words land={land} size="md" />
              </figcaption>
            </figure>
          ))}
        </div>
      ) : null}

      {close ? <Wide land={close} className="mt-16 md:mt-24" /> : null}
    </>
  );
}
