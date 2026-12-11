import { SectionLabel } from "@/components/ui/primitives";
import { principles } from "@/content/site";

/** `index` is the section's number on the page it sits on: 04 on Home, 02 on Studio. */
export function Philosophy({ index = "04" }: { index?: string }) {
  return (
    <section aria-labelledby="philosophy-title" className="bg-ink-2">
      <div className="section shell">
        <SectionLabel index={index}>How we work</SectionLabel>
        <h2 id="philosophy-title" className="sr-only">
          How we work
        </h2>
        <ol className="mt-10 md:mt-14">
          {principles.map((item, index) => (
            <li
              key={item.title}
              className="grid gap-x-6 gap-y-4 border-b border-line py-10 md:grid-cols-12 md:py-16"
              data-reveal
              style={{ "--reveal-delay": `${index * 60}ms` } as React.CSSProperties}
            >
              <div className="md:col-span-5">
                <h3 className="display display-md">{item.title}</h3>
              </div>
              <div className="md:col-span-7">
                <p className="voice text-[1.75rem] text-bone md:text-[2.25rem]">{item.statement}</p>
                {item.detail ? <p className="lede mt-4 !text-[1.05rem]">{item.detail}</p> : null}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
