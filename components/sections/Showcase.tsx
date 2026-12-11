import Image from "next/image";
import { BoardStrip } from "@/components/game/BoardStrip";
import { StrikeTable } from "@/components/game/StrikeTable";
import { LoopVideo } from "@/components/ui/LoopVideo";
import { Phone } from "@/components/ui/Phone";
import { SectionLabel } from "@/components/ui/primitives";

function Discipline({ index, title, children }: { index: string; title: string; children: React.ReactNode }) {
  return (
    <div data-reveal>
      <p className="eyebrow text-gold">{index}</p>
      <h3 className="display display-h3 mt-3">{title}</h3>
      <div className="lede mt-5 max-w-md">{children}</div>
    </div>
  );
}

const RULES = [
  { step: "Queen pocketed", note: "Worth the most, and not yet yours." },
  { step: "Cover on the next strike", note: "Sink one of your own to claim her." },
  { step: "Miss, and she returns", note: "Back to the centre. The table remembers." },
];

/* Boards from the game's store (names from the game's cosmetics.gd), each on a screen from the game.
   The first six are cut from the Play listing pictures with their captions left off. */
const PHONE = "/images/carrom-crest/phone";
const BOARDS = [
  ["Sandalwood Palace", "sandalwood-palace", "the Sandalwood Palace board"],
  ["Turquoise Lagoon", "turquoise-lagoon", "the Turquoise Lagoon board"],
  ["Arctic Frost", "arctic-frost", "the Arctic Frost board"],
  ["Sakura", "sakura", "the Sakura board"],
  ["Aqua Prism", "aqua-prism", "the Aqua Prism glass board, on the 3D table"],
  ["Mint Maple", "mint-maple", "the Mint Maple board"],
  ["Fire Opal", "fire-opal", "the Fire Opal glass board"],
  ["Olive Grove", "olive-grove", "the Olive Grove board"],
  ["Saffron Paisley", "saffron-paisley", "the Saffron Paisley board"],
  ["Pharaoh Gold", "pharaoh-gold", "the Pharaoh Gold board, on the 3D table"],
].map(([name, file, what]) => ({
  name,
  src: `${PHONE}/board-${file}.webp`,
  alt: `Carrom Crest on a phone: a match on ${what}.`,
}));

export function Showcase() {
  return (
    <section aria-labelledby="showcase-title" className="section shell">
      <SectionLabel index="03">What we work on</SectionLabel>
      <h2 id="showcase-title" className="display display-xl mt-12 max-w-[12ch] md:mt-16" data-reveal>
        One world, taken apart.
      </h2>
      <p className="lede mt-7 max-w-xl" data-reveal>
        A game is six crafts pretending to be one thing. These are the ones we care about, shown through our own work.
      </p>

      <div className="mt-20 space-y-24 md:mt-32 md:space-y-40">
        {/* Game design: the game's own world map, the one the World Tour road is drawn on. */}
        <div className="grid items-end gap-8 md:grid-cols-12 md:gap-6">
          <figure className="cut-br relative aspect-[10/7] overflow-clip md:col-span-8" data-reveal="image">
            <Image
              src="/images/carrom-crest/world-map.webp"
              alt="Part of the painted world map from Carrom Crest, the map the World Tour's road is drawn on: green islands and snowy mountain ranges in a deep blue sea."
              fill
              sizes="(min-width: 768px) 66vw, 100vw"
              className="ken-burns object-cover"
            />
          </figure>
          <div className="md:col-span-4">
            <Discipline index="A" title="Game design">
              Before a world looks like anything, it is a plan: where you begin, what stands in the way, and why you would
              keep walking.
            </Discipline>
          </div>
        </div>

        {/* Gameplay systems: a real rule, as a chain of consequences. */}
        <div className="grid gap-8 border-y border-line py-12 md:grid-cols-12 md:gap-6 md:py-20">
          <div className="md:col-span-4">
            <Discipline index="B" title="Gameplay systems">
              A good rule creates a story. In carrom, the queen has been making them for generations.
            </Discipline>
          </div>
          <ol className="md:col-span-7 md:col-start-6" data-reveal>
            {RULES.map((rule, i) => (
              <li key={rule.step} className="flex gap-5 border-b border-line py-6 last:border-b-0 md:gap-8">
                <span
                  aria-hidden="true"
                  className={`mt-1 block h-7 w-7 shrink-0 rounded-full ${i === 0 ? "bg-[#c23a30]" : "shadow-[inset_0_0_0_1px_var(--color-gold)]"}`}
                />
                <span>
                  <span className="display display-md block">{rule.step}</span>
                  <span className="voice mt-2 block text-xl text-ash md:text-2xl">{rule.note}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>

        {/* Interactive experiences: the reader plays. */}
        <div className="grid items-center gap-8 md:grid-cols-12 md:gap-6">
          <div className="md:order-2 md:col-span-4 md:col-start-9">
            <Discipline index="C" title="Interactive experiences">
              We would rather show you than tell you. This table is a small sketch made for this page, simpler than any
              game of ours. Try it.
            </Discipline>
          </div>
          <div className="w-full max-w-[52rem] md:order-1 md:col-span-7" data-reveal>
            <StrikeTable />
          </div>
        </div>

        {/* Game technology: a real board, mid-shot. */}
        <div className="relative isolate overflow-clip">
          <figure className="relative aspect-[4/5] sm:aspect-[16/10] md:aspect-[21/10]" data-reveal="image">
            <Image
              src="/images/carrom-crest/board-blaze-wide.webp"
              alt="A Carrom Crest board mid-shot: the striker blazes after a strong hit, with red and blue coins spread across the wood."
              fill
              sizes="100vw"
              className="ken-burns object-cover object-[75%_center]"
            />
          </figure>
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink via-ink/80 to-transparent pt-32">
            <Discipline index="D" title="Game technology">
              Our work runs on open tools. Carrom Crest is built with the Godot engine, with its own deterministic physics
              and a computer opponent that tests candidate shots against the real rules.
            </Discipline>
          </div>
        </div>

        {/* Mobile gaming: the game on a phone, held up in front of one of its own lands. The scene runs
            edge to edge and fades into the page; the words keep the same left line as the others. */}
        <div className="phone-stage relative isolate md:h-[clamp(36rem,48vw,52rem)]">
          <div className="relative z-10 pb-6 md:absolute md:inset-y-0 md:left-0 md:flex md:w-[44%] md:items-center md:pb-0">
            <Discipline index="E" title="Mobile gaming">
              The phone is a serious place to play. Carrom Crest needs no account. Friends join one table with a six-digit
              code from anywhere, or over a shared Wi-Fi with no internet at all.
            </Discipline>
          </div>
          <div
            className="relative left-1/2 aspect-[4/5] w-screen -translate-x-1/2 overflow-clip sm:aspect-[16/9] md:absolute md:inset-y-0 md:aspect-auto"
            data-reveal="scene"
          >
            <div className="scene-media absolute inset-0 -z-10 overflow-clip">
              <Image
                src="/images/carrom-crest/phone/ysmeera-stage-tall.webp"
                alt=""
                fill
                sizes="100vw"
                className="ken-burns object-cover sm:hidden"
              />
              <Image
                src="/images/carrom-crest/phone/ysmeera-stage-wide.webp"
                alt=""
                fill
                sizes="100vw"
                className="ken-burns hidden object-cover object-[62%_center] sm:block"
              />
              <div className="absolute inset-0 hidden bg-gradient-to-r from-ink via-ink/80 via-35% to-transparent to-60% md:block" />
              <div className="absolute inset-x-0 top-0 h-1/4 bg-gradient-to-b from-ink to-transparent" />
              <div className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-ink via-ink/60 to-transparent" />
              <div aria-hidden="true" className="grain" />
            </div>
            <div
              className="absolute left-1/2 top-1/2 w-[44%] -translate-x-1/2 -translate-y-1/2 sm:w-[24%] md:left-[70%] md:w-[clamp(11rem,18%,17rem)]"
              style={{ "--glow": "rgb(222 104 178 / 0.55)" } as React.CSSProperties}
            >
              <div aria-hidden="true" className="phone-glow" />
              <div className="phone-pose">
                <Phone label="Carrom Crest playing on a phone: a match on Ysmeera's 3D table, held up in front of the Ysmeera camp at dusk.">
                  <LoopVideo
                    src="/video/phone/ysmeera-match-720.mp4"
                    srcSmall="/video/phone/ysmeera-match-540.mp4"
                    poster="/images/carrom-crest/phone/ysmeera-match.webp"
                    sizes="(min-width: 768px) 17rem, 45vw"
                  />
                </Phone>
              </div>
            </div>
            <div className="absolute inset-x-0 bottom-0">
              <div className="shell flex justify-end pb-4 md:pb-8">
                <p className="eyebrow text-[0.56rem] text-bone/60 md:text-[0.6rem]">
                  Ysmeera <span className="text-gold">·</span> a match recorded in the game
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* User experience: the boards in play, one phone each, sliding past. */}
        <div>
          <Discipline index="F" title="User experience">
            Every shot begins with a question: where will this go? The compass guide answers it, then gets out of the way.
            Turn it off when you no longer need it.
          </Discipline>
          <div className="relative left-1/2 mt-12 w-screen -translate-x-1/2 md:mt-16" data-reveal>
            <BoardStrip boards={BOARDS} label="Ten boards from the game's store, as they look in play" />
          </div>
        </div>
      </div>
    </section>
  );
}
