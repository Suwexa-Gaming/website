/**
 * The studio portfolio. To add a title, append an entry to `games`: the games
 * index, the detail page, the sitemap and the structured data all follow it.
 *
 * `status` drives what the site is allowed to claim:
 *   - "available":  publicly downloadable. Requires a verified store URL.
 *   - "in-development": real project, not yet public. No download link is shown.
 *   - "concept": early idea. Its artwork is labelled as concept imagery.
 */
export type GameStatus = "available" | "in-development" | "concept";

export type GameImage = {
  src: string;
  alt: string;
  caption?: string;
};

export type GameTrailer = {
  full1080: string;
  full720: string;
  /** A short silent loop of the same footage. */
  teaser: string;
  poster: string;
  posterAlt: string;
  width: number;
  height: number;
  duration: string;
  isoDuration: string;
  uploadDate: string;
};

export type Game = {
  slug: string;
  title: string;
  subtitle: string;
  status: GameStatus;
  genre: string;
  platforms: string[];
  engine?: string;
  version?: string;
  summary: string;
  description: string[];
  keyArt: GameImage & { width: number; height: number };
  /** Wide atmospheric art with no text in it, for full-bleed bands. */
  world: GameImage;
  /** The title's logo, trimmed to its visible edges. */
  logo: GameImage & { width: number; height: number };
  trailer?: GameTrailer;
  /** Portrait 1080 x 1920 captures taken from the game. */
  screens: GameImage[];
  lands?: { name: string; src: string; alt: string }[];
  features: { title: string; items: string[] }[];
  facts: { label: string; value: string }[];
  store: {
    name: string;
    packageId: string;
    /** Set only once the public listing resolves. Without it no download link renders. */
    url: string | null;
    pendingNote: string;
  };
  privacyUrl?: string;
};

const CARROM = "/images/carrom-crest";

/** The public listing. The environment variable only exists to point somewhere else. */
const CARROM_PLAY_URL =
  process.env.NEXT_PUBLIC_CARROM_CREST_PLAY_URL || "https://play.google.com/store/apps/details?id=dev.carromcrest.game";

export const games: Game[] = [
  {
    slug: "carrom-crest",
    title: "Carrom Crest",
    subtitle: "The Shattered Crest",
    status: "available",
    genre: "Board game with a story",
    platforms: ["Android"],
    engine: "Godot 4",
    version: "2.0.4",
    summary:
      "Carrom with real physics and a story of its own. Travel 21 invented lands, face the Keeper who guards each shard at the table, and bring colour back to a broken world.",
    description: [
      "Carrom is a game of touch: a flick, a rebound, a coin that stops one finger short of the pocket. Carrom Crest is built around that feeling. Every coin slides, collides and rebounds under simulated physics, with no canned animations standing in for the real thing.",
      "Around the table is a world. The Great Crest hung over the First Board and it kept the peace, until it was broken. Each land has its own painted setting, its own verse and its own original music, and each victory brings colour back to a land under the Stillness. It also costs someone something.",
    ],
    keyArt: {
      src: `${CARROM}/key-art-film.webp`,
      width: 1280,
      height: 720,
      alt: "Carrom Crest key art: the game's golden logo under the Great Crest, standing on a desert plain in front of two pyramids.",
    },
    world: {
      src: `${CARROM}/world-crest.webp`,
      alt: "The Great Crest, a golden sunburst with a compass star at its heart, hanging over a snowy range under an aurora.",
    },
    logo: {
      src: `${CARROM}/logo.webp`,
      width: 1389,
      height: 1000,
      alt: "Carrom Crest logo",
    },
    trailer: {
      full1080: "/video/carrom-crest-film-1080.mp4",
      full720: "/video/carrom-crest-film-720.mp4",
      teaser: "/video/carrom-crest-film-loop.mp4",
      poster: `${CARROM}/key-art-film.webp`,
      posterAlt: "The Carrom Crest logo in gold under the Great Crest, on a desert plain in front of two pyramids.",
      width: 1920,
      height: 1080,
      duration: "1:01",
      isoDuration: "PT1M1S",
      uploadDate: "2026-11-22",
    },
    screens: [
      {
        src: `${CARROM}/play/wood-1.webp`,
        alt: "A carrom match on a warm wooden board: the striker bursts into flame on a six-shot streak while the aim guide points across the table.",
        caption: "Set the board ablaze",
      },
      {
        src: `${CARROM}/play/wood-2.webp`,
        alt: "The final table against Oliver on a deep blue board, with a 200k prize and the queen in play.",
        caption: "The Final Table awaits",
      },
      {
        src: `${CARROM}/play/wood-3.webp`,
        alt: "A rose-wood carrom board mid-match, with the aim guide lined up on a cut shot.",
        caption: "Master every strike",
      },
      {
        src: `${CARROM}/play/wood-4.webp`,
        alt: "A wooden board with a striped frame and a rainbow striker, coins scattered after the break.",
        caption: "Claim your colours",
      },
      {
        src: `${CARROM}/play/wood-5.webp`,
        alt: "The 3D view: a light wooden carrom table in perspective on a crimson background.",
        caption: "Rule the 3D table",
      },
      {
        src: `${CARROM}/play/wood-7.webp`,
        alt: "A pale golden wooden board with teal frame edges and the aim guide drawn from the striker.",
        caption: "Forge your legend",
      },
      {
        src: `${CARROM}/keeper-niran.webp`,
        alt: "Story scene: Niran, Keeper of Lanthira, shown as a crimson seal above a river of lanterns, with a line of dialogue.",
        caption: "A Keeper, before the match",
      },
      {
        src: `${CARROM}/world-tour.webp`,
        alt: "The World Tour screen: painted cards for each land along the road, with coin and rank information at the top.",
        caption: "The World Tour",
      },
      {
        src: `${CARROM}/friend-room.webp`,
        alt: "A friend room with a five-digit code and three players listed, offering to start a three-player match for points.",
        caption: "A same-Wi-Fi room for friends",
      },
      {
        src: `${CARROM}/player-card.webp`,
        alt: "The player card: a compass emblem with the title Wanderer, the player's name and numbers, and the Journey road leading to a sealed next title.",
        caption: "The player card, and the first step of the Journey",
      },
    ],
    lands: [
      { name: "Lanthira", src: `${CARROM}/lands/lanthira.webp`, alt: "Lanthira: a night city of dark towers above a river filled with small lights." },
      { name: "Orumeth", src: `${CARROM}/lands/orumeth.webp`, alt: "Orumeth: small roofs among jagged snow-capped peaks at dusk, above a sea of cloud." },
      { name: "Aelmira", src: `${CARROM}/lands/aelmira.webp`, alt: "Aelmira: tall palms on a shore at sunset, with a calm sea behind them." },
      { name: "Nalithe", src: `${CARROM}/lands/nalithe.webp`, alt: "Nalithe: a white hilltop town on a green island above clear blue water." },
    ],
    features: [
      {
        title: "Real carrom, real physics",
        items: [
          "Coins that slide, collide and rebound naturally",
          "Slingshot aiming with an optional compass guide and power meter",
          "The 2D board as the standard table, with 3D tables and 3D worlds one tap away",
        ],
      },
      {
        title: "Play your way",
        items: [
          "A computer opponent on Easy, Medium or Hard that plans real shots, including bank shots",
          "Pass and play with 2 or 4 players on one phone",
          "Carrom, Pro Rules, Freestyle and Disc Pool, with boards, strikers and coin designs in the store",
        ],
      },
      {
        title: "Play with friends",
        items: [
          "2 to 4 phones in a private online room, joined with a 6-digit code",
          "Same-Wi-Fi rooms for playing with no internet, and no account either way",
          "A player card with 21 titles, forged emblems and sigils, a banner for every land and a stats page",
        ],
      },
    ],
    facts: [
      { label: "Platform", value: "Android" },
      { label: "Genre", value: "Board game" },
      { label: "Players", value: "1 to 4" },
      { label: "Connection", value: "Offline, or online with friends" },
      { label: "Account", value: "None needed" },
      { label: "Ads", value: "Optional rewarded, and one after each match" },
    ],
    store: {
      name: "Google Play",
      packageId: "dev.carromcrest.game",
      url: CARROM_PLAY_URL,
      pendingNote: "",
    },
    privacyUrl: "/games/carrom-crest/privacy",
  },
];

export const genreSpace = [
  { name: "Pool", note: "Tables, angles and the long shot" },
  { name: "Casual", note: "Easy to begin, hard to put down" },
  { name: "Strategy", note: "Decisions that outlast the turn" },
  { name: "Original worlds", note: "Ideas with no rulebook yet" },
] as const;

export function getGame(slug: string) {
  return games.find((game) => game.slug === slug);
}

export const statusLabel: Record<GameStatus, string> = {
  available: "Available now",
  "in-development": "In development",
  concept: "Concept",
};
