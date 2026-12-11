export const site = {
  name: "Suwexa Gaming",
  shortName: "Suwexa",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://suwexa.vercel.app").replace(/\/$/, ""),
  description:
    "Suwexa Gaming is an independent game development studio building original interactive worlds. Home of Carrom Crest.",
  statement: "An independent game development studio. We build worlds worth playing.",
  /** Public studio address. */
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "suwexagaming@gmail.com",
} as const;

export const navigation = [
  { href: "/", label: "Home" },
  { href: "/games", label: "Our Games" },
  { href: "/studio", label: "Studio" },
  { href: "/news", label: "News" },
  { href: "/contact", label: "Contact" },
] as const;

export const principles: readonly { title: string; statement: string; detail?: string }[] = [
  {
    title: "Feel first",
    statement: "A game of touch has to feel right in the hand before anything else ships.",
  },
  {
    title: "Nothing hidden",
    statement: "No account and nothing to buy.",
    detail: "Reward videos are optional, and one short ad plays after each match. We say so up front.",
  },
  {
    title: "Every change, dated",
    statement: "Updates are written up on this site, with their dates.",
  },
];

export type SocialName = "Facebook" | "YouTube" | "Instagram" | "Reddit";

/**
 * The studio's own pages on other sites, linked from the footer. Plain links only, with no embedded
 * feeds or buttons, so nothing from these sites loads here. An entry shows once its address is filled in.
 */
export const social: readonly { name: SocialName; href: string }[] = [
  { name: "Facebook", href: "https://www.facebook.com/suwexastudio/" },
  { name: "YouTube", href: "https://www.youtube.com/@SuwexaGaming" },
  { name: "Instagram", href: "https://www.instagram.com/suwexagaming/" },
  { name: "Reddit", href: "https://www.reddit.com/user/suwexagaming/" },
];
