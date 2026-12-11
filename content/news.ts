/**
 * Studio news. Newest first. To publish, add an entry: the news index, the
 * article page, the home page teaser and the sitemap all follow it.
 * Only record things that have actually happened, with the date they happened.
 */
export type Article = {
  slug: string;
  title: string;
  /** ISO date (YYYY-MM-DD). */
  date: string;
  category: "Studio" | "Development" | "Release";
  excerpt: string;
  image?: { src: string; alt: string; width: number; height: number };
  body: string[];
};

export const articles: Article[] = [
  {
    slug: "carrom-crest-2-0-4-is-on-google-play",
    title: "Carrom Crest 2.0.4 is on Google Play",
    date: "2026-12-09",
    category: "Release",
    excerpt: "One page for every reward, two lands rebuilt, a new icon and a smaller download.",
    image: {
      src: "/images/carrom-crest/news/pharaoh-gold-angle.webp",
      alt: "The Pharaoh Gold board in Carrom Crest, seen low across a corner: pale wood in a black ebony frame, with the coins set in the centre, on a dark red background.",
      width: 1920,
      height: 1080,
    },
    body: [
      "Carrom Crest 2.0.4 is live on Google Play as of 9 December 2026.",
      "Everything you can collect now sits on one Rewards page: the login week, the champion chest, daily gifts and missions.",
      "Watch & earn puts the optional videos in one place. Watch one if you want coins, Crest Cash, an extra spin or an early gift.",
      "Against the computer, the biggest coin bets now open up as the opponent gets harder.",
      "Two lands have been rebuilt: Ysmeera, the Camp of Mirrors in the Glass Sands, and Solmira, the Bay of Drums on the Wild Edge.",
      "The game also has a new icon and a new opening card, cleaner menus, a smaller download and fixes.",
      "One change to ads: a short full-screen ad now plays after each finished match. Rewarded videos stay optional, and there are still no purchases. The game’s privacy policy has been updated for this version.",
      "The trailer on the Carrom Crest page is new as well. It runs for a minute and shows the wooden tables.",
    ],
  },
  {
    slug: "carrom-crest-2-0-3-is-on-google-play",
    title: "Carrom Crest 2.0.3 is on Google Play",
    date: "2026-11-18",
    category: "Release",
    excerpt: "A smaller download, and in 3D each city’s home screen now stands on that city’s own backdrop.",
    image: {
      src: "/images/carrom-crest/feature-graphic-sandalwood.webp",
      alt: "The Carrom Crest logo and the words \"Real carrom · Real physics\" beside a sandalwood carrom board with red and white striped edges, on a dark red background.",
      width: 1024,
      height: 500,
    },
    body: [
      "Carrom Crest 2.0.3 went live on Google Play on 18 November 2026. Version 2.0.4 has since followed, on 9 December 2026.",
      "The download is smaller: art and sound the game no longer used, such as the old prologue's backdrops, have been left out.",
      "In 3D, each city’s home screen now stands on that city’s own match backdrop, the same one you play on there. The classic table keeps its lounge.",
      "Ads work as before: reward videos are optional and give bonus coins and Crest Cash, and a short ad appears between some matches.",
    ],
  },
  {
    slug: "carrom-crest-2-0-2-is-on-google-play",
    title: "Carrom Crest 2.0.2 is on Google Play",
    date: "2026-11-16",
    category: "Release",
    excerpt: "Carrom Crest is out on Google Play, with the full story, online rooms for friends and a new trailer.",
    image: {
      src: "/images/carrom-crest/feature-graphic.webp",
      alt: "The Carrom Crest logo in gold under the Great Crest, on a desert plain in front of two pyramids.",
      width: 1024,
      height: 500,
    },
    body: [
      "Carrom Crest 2.0.2 is live on Google Play as of 16 November 2026. The download button on the Carrom Crest page now leads to the listing.",
      "The Shattered Crest is the whole story now: 21 lands, a Keeper in each, original music for every land and a new opening film that walks you through the Citadel before the Crest breaks.",
      "Friends no longer need to share a network. Open a private online room, pass on its 6-digit code, and 2 to 4 phones can play from anywhere. Same-Wi-Fi rooms remain for playing with no internet at all.",
      "The 2D board is now the standard table, with 3D tables and 3D worlds one tap away. The player card has been rebuilt, with 21 titles to climb, forged emblems and sigils, a banner for every land and a stats page. Carrom, Pro Rules, Freestyle and Disc Pool are all in, and the store holds boards, strikers and coin designs.",
      "This version also carries ads through AdMob: rewarded ads you choose to watch, and an occasional full-screen ad between matches, never during play. The game’s privacy policy has been updated to cover ads and online rooms.",
      "There is a new trailer too: 40 seconds, on the Carrom Crest page.",
    ],
  },
  {
    slug: "the-studio-opens-its-doors",
    title: "The studio opens its doors",
    date: "2026-11-06",
    category: "Studio",
    excerpt: "Suwexa Gaming now has a home of its own on the web, and a place to show the work as it happens.",
    image: {
      src: "/images/carrom-crest/lands/ysmeera-band.webp",
      alt: "Ysmeera, the Camp of Mirrors, one of the 21 lands in Carrom Crest: tents and lanterns at dusk before a line of mirrored towers.",
      width: 2458,
      height: 1024,
    },
    body: [
      "Suwexa Gaming is an independent game development studio, and as of today this site is where we show what we are making.",
      "There is not much ceremony to it. The site holds the games, the thinking behind them and a way to reach us. When something real happens, it will be written down here, with its date.",
      "If you would like to talk about games, publishing or anything else you think we should hear, the contact page is open.",
    ],
  },
  {
    slug: "carrom-crest-2-0-1-the-shattered-crest",
    title: "Carrom Crest 2.0.1: The Shattered Crest",
    date: "2026-11-05",
    category: "Development",
    excerpt: "Version 2.0.1 turns the World Tour into a story, puts friends in one room and rebuilds every land in 3D.",
    image: {
      src: "/images/carrom-crest/key-art.webp",
      alt: "Carrom Crest key art: the golden Great Crest cracking apart in front of a mountain range under an aurora.",
      width: 1280,
      height: 720,
    },
    body: [
      "The work on Carrom Crest 2.0.1 came together on 5 November 2026, and the update is now being prepared for release on Google Play.",
      "The World Tour has become a story. In The Shattered Crest, players travel 21 invented lands and face the Keeper who guards each shard at the table. Every land has its own painted world and its own original music.",
      "Friends can now play together in one room: 2, 3 or 4 phones on the same Wi-Fi or hotspot, joined with a 5-digit code. Two play one on one, four play as two teams, and three play each for themselves for points. There is no account to create and no internet connection to find.",
      "The update also adds a player card with sigils, banners and eight titles to earn, along with a new compass aim guide. The game still has no ads and no account.",
      "The first trailer is also finished: 40 seconds of the story and the table. You can watch it on the Carrom Crest page.",
    ],
  },
];

export function getArticle(slug: string) {
  return articles.find((article) => article.slug === slug);
}

export function formatDate(iso: string) {
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(`${iso}T00:00:00Z`),
  );
}
