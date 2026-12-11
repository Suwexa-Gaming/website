import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Philosophy } from "@/components/sections/Philosophy";
import { Showcase } from "@/components/sections/Showcase";
import { Arrow, PageHeader, SectionLabel } from "@/components/ui/primitives";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: "Studio",
  description: "Suwexa Gaming is an independent game development studio. How we think, what we work on, and a press kit for anyone writing about us.",
  alternates: { canonical: "/studio" },
};

const FACTS = [
  { label: "Studio", value: site.name },
  { label: "Type", value: "Independent game development studio" },
  { label: "First title", value: "Carrom Crest (Android)" },
  { label: "Press contact", value: site.email },
];

const DOWNLOADS = [
  { label: "Studio logo", detail: "PNG, 2036 × 486", href: "/press/suwexa-gaming-logo.png" },
  { label: "Studio mark, flat", detail: "SVG", href: "/brand/suwexa-mark.svg" },
  { label: "Wordmark, flat", detail: "SVG", href: "/brand/suwexa-wordmark.svg" },
  { label: "Carrom Crest logo", detail: "PNG, 1417 × 938", href: "/press/carrom-crest-logo.png" },
  { label: "Carrom Crest app icon", detail: "PNG, 512 × 512", href: "/press/carrom-crest-icon-512.png" },
  { label: "Carrom Crest key art: the board", detail: "WebP, 2560 × 1440", href: "/images/carrom-crest/board-hero-wide.webp" },
  { label: "Carrom Crest key art: the desert", detail: "WebP, 1280 × 720", href: "/images/carrom-crest/key-art-film.webp" },
  { label: "Carrom Crest trailer", detail: "MP4, 1080p", href: "/video/carrom-crest-film-1080.mp4" },
];

export default function StudioPage() {
  return (
    <>
      <PageHeader label="The studio" title="Small, on purpose.">
        Suwexa Gaming is an independent game development studio. We are at the beginning, and we like it here: every
        decision is still close enough to the game to matter.
      </PageHeader>

      {/* The studio's own table, its mark inlaid in the wood. It melts into the page at the top and bottom. */}
      <figure className="relative isolate aspect-video w-full overflow-clip sm:aspect-[16/8] lg:aspect-[21/8]">
        <Image
          src="/images/studio/suwexa-table.webp"
          alt="A walnut games table with the Suwexa S and name inlaid in the wood, carrom coins, a die and two game chips. A studio render."
          fill
          priority
          sizes="100vw"
          className="ken-burns -z-10 object-cover object-[50%_45%]"
        />
        <div className="absolute inset-x-0 top-0 h-1/3 bg-gradient-to-b from-ink to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink to-transparent" />
        {/* The table is a studio render, not gameplay, and says so. */}
        <figcaption className="shell eyebrow absolute inset-x-0 bottom-4 text-[0.6rem] text-bone/70">Studio render</figcaption>
      </figure>

      <section aria-label="What we are building" className="section shell grid gap-10 md:grid-cols-12 md:gap-6">
        <p className="voice text-[2.2rem] md:col-span-7 md:text-[3.4rem]" data-reveal>
          We want to make original games, build worlds people recognise and reach players wherever they happen to be.
        </p>
        <div className="space-y-5 md:col-span-4 md:col-start-9" data-reveal>
          <p className="lede">
            None of that happens at once, and we would not believe a studio that claimed it did. So we measure ourselves by
            the work in front of us: whether it plays well, whether it respects the person holding it, and whether it is
            better this month than last.
          </p>
          <p className="lede">Our first game is Carrom Crest. It is where we learned what we care about.</p>
          <Link href="/games/carrom-crest" className="btn btn-ghost mt-3 max-w-full whitespace-normal">
            See Carrom Crest <Arrow />
          </Link>
        </div>
      </section>

      <Showcase index="01" />
      <Philosophy index="02" />

      <section id="press" aria-labelledby="press-title" className="scroll-mt-24 bg-ink-2">
        <div className="section shell">
          <SectionLabel index="03">Press kit</SectionLabel>
          <h2 id="press-title" className="display display-lg mt-10" data-reveal>
            Writing about us?
          </h2>
          <div className="mt-12 grid grid-cols-[minmax(0,1fr)] gap-12 md:grid-cols-12 md:gap-6">
            <dl className="md:col-span-5" data-reveal>
              {FACTS.map((fact) => (
                <div key={fact.label} className="border-t border-line py-4">
                  <dt className="eyebrow text-[0.62rem] text-ash">{fact.label}</dt>
                  <dd className="mt-1.5 break-words">{fact.value}</dd>
                </div>
              ))}
            </dl>
            <div className="md:col-span-6 md:col-start-7" data-reveal>
              {/* The studio's logo as it appears everywhere else: the 3D mark and name, with GAMING beneath. */}
              <div className="flex items-center bg-ink p-6 sm:p-8">
                <Image
                  src="/images/brand/suwexa-logo-3d-gaming.webp"
                  alt="Suwexa Gaming"
                  width={2084}
                  height={534}
                  sizes="(min-width: 768px) 320px, 70vw"
                  className="h-auto w-[70vw] max-w-[320px]"
                />
              </div>
              <ul className="mt-2">
                {DOWNLOADS.map((item) => (
                  <li key={item.href} className="border-b border-line">
                    <a href={item.href} download className="group flex items-center justify-between gap-4 py-4">
                      <span className="font-medium">{item.label}</span>
                      <span className="flex shrink-0 items-center gap-4 text-sm whitespace-nowrap text-ash">
                        {item.detail}
                        <Arrow className="rotate-90 text-gold" />
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
