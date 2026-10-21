import SkylineArt from "@/components/SkylineArt";

const YEARS = [
  { year: "2025", name: "h4ckc0n 2025" },
  { year: "2023", name: "h4ckc0n 2023" },
  { year: "2022", name: "Workshops and talks" },
  { year: "2019", name: "h4ckc0n 2019" },
  { year: "2018", name: "h4ckc0n 2018" },
  { year: "2017", name: "h4ckc0n 2017" },
  { year: "2016", name: "h4ckc0n 2016" },
  { year: "2015", name: "h4ckc0n 2015" },
];

const RULE = "border-[#0a0a0a]/30";

export default function EventsSection() {
  return (
    <section id="events" className="bg-[#e6e6e2] text-[#0a0a0a]">
      <div className="mx-auto w-full max-w-6xl px-6 py-16 sm:px-10 sm:py-24">
        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2">
          <span className="font-mono text-xs tracking-widest">[ 02 ]</span>
          <h2 className="font-mono text-3xl font-bold uppercase leading-none tracking-tight sm:text-4xl">
            Past Events
          </h2>
          <span className="hidden font-mono text-xs tracking-widest opacity-70 md:inline">
            {"// TALKS, WORKSHOPS, CTFs AND MORE"}
          </span>
        </div>

        <div className="mt-10 flex flex-col gap-8 md:mt-12 md:flex-row md:gap-6">
          <div className="flex flex-col gap-4 md:w-[30%]">
            <ul className={`border-t ${RULE}`}>
              {YEARS.map(({ year, name }) => (
                <li key={year + name} className={`border-b ${RULE}`}>
                  <details className="group">
                    <summary className="grid cursor-pointer list-none grid-cols-[3.5rem_1fr_auto] items-center py-2 font-mono text-sm transition-colors hover:text-[#ff3333] [&::-webkit-details-marker]:hidden">
                      <span>{year}</span>
                      <span>{name}</span>
                      <span className="transition-transform duration-200 group-open:rotate-45">
                        +
                      </span>
                    </summary>
                    <p className="pb-2 font-mono text-sm opacity-80">
                      Details will come soon.
                    </p>
                  </details>
                </li>
              ))}
            </ul>

            <div>
              <a
                href="https://ctftime.org/team/15154/"
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-block border px-4 py-2 font-mono text-xs tracking-widest transition-colors hover:border-[#ff3333] hover:text-[#ff3333] ${RULE}`}
              >
                [ VIEW ALL EVENTS ]
              </a>
            </div>
          </div>

          <div className="min-w-0 flex-1 self-end">
            <SkylineArt />
          </div>
        </div>
      </div>
    </section>
  );
}
