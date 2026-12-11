import Image from "next/image";
import Link from "next/link";
import { SocialIcon } from "@/components/brand/SocialIcon";
import { Wordmark } from "@/components/brand/Wordmark";
import { Arrow } from "@/components/ui/primitives";
import { games } from "@/content/games";
import { navigation, site, social } from "@/content/site";

const studioLinks = [
  { href: "/studio#press", label: "Press kit" },
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms of Use" },
] as const;

export function Footer() {
  const follow = social.filter((page) => page.href);
  const released = games.flatMap((game) => (game.status === "available" && game.icon ? [{ ...game, icon: game.icon }] : []));

  return (
    <footer className="border-t border-line bg-ink">
      <div className="shell pt-16 pb-10 md:pt-24">
        {/* Phones: studio, game card, then the two link columns side by side. Desktop: studio, links, card. */}
        <div className="grid gap-10 md:grid-cols-2 md:gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <Image
              src="/images/brand/suwexa-logo-3d-gaming.webp"
              alt="Suwexa Gaming"
              width={2084}
              height={534}
              sizes="(min-width: 768px) 300px, 240px"
              className="h-auto w-[240px] max-w-full md:w-[300px]"
            />
            <p className="voice mt-6 text-[1.9rem] text-bone md:mt-8 md:text-[2.2rem]">See you at the table.</p>
            {follow.length ? (
              <ul aria-label="Suwexa Gaming on other sites" className="mt-6 flex flex-wrap gap-3 md:mt-8">
                {follow.map((page) => (
                  <li key={page.name}>
                    <a
                      href={page.href}
                      target="_blank"
                      rel="me noopener noreferrer"
                      aria-label={`Suwexa Gaming on ${page.name}`}
                      className="grid size-11 place-items-center text-bone shadow-[inset_0_0_0_1px_rgba(244,244,242,0.22)] transition-[box-shadow,background-color] duration-500 ease-cinema hover:bg-ink-3 hover:shadow-[inset_0_0_0_1px_var(--color-gold)]"
                    >
                      <SocialIcon name={page.name} className="size-[18px]" />
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          {released.length ? (
            <div className="lg:order-last lg:col-span-3">
              <p className="eyebrow text-ash">Our games</p>
              <ul className="mt-4 space-y-3">
                {released.map((game) => (
                  <li
                    key={game.slug}
                    className="bg-ink-2 p-4 shadow-[inset_0_0_0_1px_var(--color-line)] [clip-path:polygon(0_0,100%_0,100%_calc(100%-var(--cut)),calc(100%-var(--cut))_100%,0_100%)]"
                  >
                    <div className="flex items-center gap-4">
                      <Link href={`/games/${game.slug}`} tabIndex={-1} aria-hidden="true" className="shrink-0">
                        <Image src={game.icon.src} alt="" width={64} height={64} className="size-16 rounded-[14px]" />
                      </Link>
                      <div className="min-w-0">
                        <p className="eyebrow text-gold">Available now</p>
                        <Link href={`/games/${game.slug}`} className="link-line mt-1.5 inline-block text-lg font-semibold">
                          {game.title}
                        </Link>
                        <p className="text-sm text-ash">{game.subtitle}</p>
                      </div>
                    </div>
                    {game.store.url ? (
                      <a href={game.store.url} target="_blank" rel="noopener noreferrer" className="btn btn-primary mt-4 w-full">
                        Get it on {game.store.name} <Arrow />
                      </a>
                    ) : null}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <div className="grid grid-cols-2 gap-8 md:col-span-2 lg:col-span-4">
            <nav aria-label="Footer">
              <p className="eyebrow text-ash">Explore</p>
              <ul className="mt-4 space-y-1.5">
                {navigation.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className="link-line inline-block py-1 text-[0.95rem]">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <div>
              <p className="eyebrow text-ash">Studio</p>
              <ul className="mt-4 space-y-1.5 text-[0.95rem]">
                {studioLinks.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className="link-line inline-block py-1">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <Wordmark className="mt-14 h-auto w-full text-ink-3 md:mt-24" title="Suwexa Gaming" />

        <div className="mt-8 flex flex-col justify-between gap-2 text-sm text-ash sm:flex-row">
          <p>
            &copy; {new Date().getFullYear()} {site.name}. All rights reserved.
          </p>
          <p>No trackers. No cookie banner.</p>
        </div>
      </div>
    </footer>
  );
}
