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

/** A silent loop from the game's own film: a tall cut in two sizes and a wide band of it, each with a still. */
export type GameFilm = {
  wide: string;
  tall: string;
  tallSmall: string;
  posterWide: string;
  posterTall: string;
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
  /** The game's own film, played behind its title on Home, the games list and its page. */
  film: GameFilm;
  /** The title's logo, trimmed to its visible edges. */
  logo: GameImage & { width: number; height: number };
  /** 1200 x 630 card shown when the game's page is shared. Without it, the key art is used. */
  share?: GameImage;
  /** The store icon, square. Released games with one get a card in the footer. */
  icon?: GameImage;
  trailer?: GameTrailer;
  /** Portrait 1080 x 1920 captures taken from the game. */
  screens: GameImage[];
  /** A few of the game's places, shown large. Region, place and line are the game's own words. */
  lands?: { name: string; region?: string; place?: string; line?: string; src: string; alt: string }[];
  /**
   * Board footage from the game. The reel is one camera orbit with the board changing under it every
   * `slot` seconds; `boards` lists them in the reel's order, with a still of each.
   */
  tables?: {
    reel: { src: string; srcSmall: string; poster: string; slot: number };
    boards: { name: string; frame: string; poster: string }[];
  };
  /** Feature groups; a group may show a strike recorded in the game beside its words. */
  features: {
    title: string;
    items: string[];
    strike?: { src: string; srcSmall: string; poster: string; board: string; alt: string };
  }[];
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
    // The walk through the castle: the first 38 seconds of the game's opening film.
    film: {
      wide: "/video/castle-walk-wide.mp4",
      tall: "/video/castle-walk-tall-720.mp4",
      tallSmall: "/video/castle-walk-tall-480.mp4",
      posterWide: `${CARROM}/castle-walk-wide.webp`,
      posterTall: `${CARROM}/castle-walk-tall.webp`,
    },
    // The logo from the game's own main menu.
    logo: {
      src: `${CARROM}/logo-cinematic.webp`,
      width: 1417,
      height: 938,
      alt: "Carrom Crest logo",
    },
    icon: {
      src: `${CARROM}/icon.webp`,
      alt: "Carrom Crest app icon: a striker with the Crest's compass star, a black coin and the red queen on dark wood.",
    },
    share: {
      src: `${CARROM}/share-card.jpg`,
      alt: "Carrom Crest, The Shattered Crest, available now on Google Play: the game's logo beside the castle from the game's opening, its golden sunburst doors parting onto a great hall with chandeliers and a red-carpeted stair. Suwexa Gaming.",
    },
    trailer: {
      full1080: "/video/carrom-crest-film-1080.mp4",
      full720: "/video/carrom-crest-film-720.mp4",
      teaser: "/video/carrom-crest-film-loop.mp4",
      poster: `${CARROM}/trailer-poster-tables-3d.webp`,
      posterAlt: "A frame from the Carrom Crest trailer: the words \"Tables in true 3D.\" beside a phone showing a wooden carrom board tilted in 3D, on a deep red background.",
      width: 1920,
      height: 1080,
      duration: "0:55",
      isoDuration: "PT55S",
      uploadDate: "2026-11-22",
    },
    screens: [
      {
        src: `${CARROM}/phone/screen-board-ablaze.webp`,
        alt: "A carrom match on a warm wooden board: the striker bursts into flame on a six-shot streak while the aim guide points across the table.",
        caption: "Set the board ablaze",
      },
      {
        src: `${CARROM}/phone/screen-final-table.webp`,
        alt: "The final table against Oliver on a deep blue board, with a 200k prize and the queen in play.",
        caption: "The Final Table awaits",
      },
      {
        src: `${CARROM}/phone/screen-every-strike.webp`,
        alt: "A rose-wood carrom board mid-match, with the aim guide lined up on a cut shot.",
        caption: "Master every strike",
      },
      {
        src: `${CARROM}/phone/screen-your-colours.webp`,
        alt: "A wooden board with a striped frame and a rainbow striker, coins scattered after the break.",
        caption: "Claim your colours",
      },
      {
        src: `${CARROM}/phone/screen-3d-table.webp`,
        alt: "The 3D view: a light wooden carrom table in perspective on a crimson background.",
        caption: "Rule the 3D table",
      },
      {
        src: `${CARROM}/phone/screen-your-legend.webp`,
        alt: "A pale golden wooden board with teal frame edges and the aim guide drawn from the striker.",
        caption: "Forge your legend",
      },
      {
        src: `${CARROM}/phone/screen-keeper-niran.webp`,
        alt: "Story scene: Niran, Keeper of Lanthira, shown as a crimson seal above a river of lanterns, with a line of dialogue.",
        caption: "A Keeper, before the match",
      },
      {
        src: `${CARROM}/phone/screen-world-tour.webp`,
        alt: "The World Tour screen: painted cards for each land along the road, with coin and rank information at the top.",
        caption: "The World Tour",
      },
      {
        src: `${CARROM}/phone/screen-friend-room.webp`,
        alt: "A friend room with a five-digit code and three players listed, offering to start a three-player match for points.",
        caption: "A same-Wi-Fi room for friends",
      },
      {
        src: `${CARROM}/phone/screen-player-card.webp`,
        alt: "The player card: a compass emblem with the title Wanderer, the player's name and numbers, and the Journey road leading to a sealed next title.",
        caption: "The player card, and the first step of the Journey",
      },
    ],
    // The four strongest lands. The first (Seravane) and last (Ankareth) are shown across the whole screen, the middle two side by side.
    // Each picture is a camera-style window cut from the land's 360-degree panorama in the game.
    // The Lanthira, Orumeth, Aelmira and Nalithe pictures, and the older seravane.webp, stay in the lands folder, unused.
    // Five boards recorded in the game: one orbit, two turns round, 9.6 s per board (work/website/boards).
    tables: {
      reel: {
        src: "/video/boards/board-reel-1600.mp4",
        srcSmall: "/video/boards/board-reel-720.mp4",
        poster: `${CARROM}/boards/board-reel.webp`,
        slot: 9.6,
      },
      boards: [
        { name: "Pharaoh Gold", frame: "Black Ebony", poster: `${CARROM}/boards/pharaoh-gold-orbit.webp` },
        { name: "Turquoise Lagoon", frame: "Teal & Gold", poster: `${CARROM}/boards/turquoise-lagoon-orbit.webp` },
        { name: "Sakura", frame: "Rose Gold", poster: `${CARROM}/boards/sakura-orbit.webp` },
        { name: "Mint Maple", frame: "Emerald Lacquer", poster: `${CARROM}/boards/mint-maple-orbit.webp` },
        { name: "Olive Grove", frame: "Gold Leaf", poster: `${CARROM}/boards/olive-grove-orbit.webp` },
      ],
    },
    lands: [
      {
        name: "Seravane",
        region: "The Sapphire Coast",
        place: "The Long Sea Wall",
        line: "Where the last light lingers on the water.",
        src: `${CARROM}/lands/seravane-view.webp`,
        alt: "Seravane, the Long Sea Wall: a stone sea wall with a tall gate and small towers across still water at sunset, seen from a cobbled shore.",
      },
      {
        name: "Ysmeera",
        region: "The Glass Sands",
        place: "The Camp of Mirrors",
        line: "Where no two travellers see the same city.",
        src: `${CARROM}/lands/ysmeera-view.webp`,
        alt: "Ysmeera, the Camp of Mirrors: tents, rugs and lanterns on the sand at dusk, before a line of mirrored towers.",
      },
      {
        name: "Solmira",
        region: "The Wild Edge",
        place: "The Bay of Drums",
        line: "Where the whole city once danced on the shore.",
        src: `${CARROM}/lands/solmira-view.webp`,
        alt: "Solmira, the Bay of Drums: drums on a beach between palm trees, with green hills and tall rocks across the bay.",
      },
      {
        name: "Ankareth",
        region: "The Old Kingdoms",
        place: "The Plain of Patient Stones",
        line: "Where the law is older than the stones that keep it.",
        src: `${CARROM}/lands/ankareth-view.webp`,
        alt: "Ankareth, the Plain of Patient Stones: three pyramids and an obelisk on a cracked desert plain under a bright sky.",
      },
    ],
    features: [
      {
        title: "Real carrom, real physics",
        items: [
          "Coins that slide, collide and rebound naturally",
          "Slingshot aiming with an optional compass guide and power meter",
          "The 2D board as the standard table, with 3D tables and 3D worlds one tap away",
        ],
        strike: {
          src: "/video/strikes/turquoise-lagoon-strike-1080.mp4",
          srcSmall: "/video/strikes/turquoise-lagoon-strike-720.mp4",
          poster: `${CARROM}/strikes/turquoise-lagoon-strike.webp`,
          board: "Turquoise Lagoon",
          alt: "A full-power strike breaks the centre cluster on the Turquoise Lagoon board, and the coins scatter across the table.",
        },
      },
      {
        title: "Play your way",
        items: [
          "A computer opponent on Easy, Medium or Hard that plans real shots, including bank shots",
          "Pass and play with 2 or 4 players on one phone",
          "Carrom, Pro Rules, Freestyle and Disc Pool, with boards, strikers and coin designs in the store",
        ],
        strike: {
          src: "/video/strikes/sakura-strike-1080.mp4",
          srcSmall: "/video/strikes/sakura-strike-720.mp4",
          poster: `${CARROM}/strikes/sakura-strike.webp`,
          board: "Sakura",
          alt: "A full-power strike breaks the centre cluster on the Sakura board, then the other player takes a turn.",
        },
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
