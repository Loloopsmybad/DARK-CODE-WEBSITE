import JoinArt from "@/components/JoinArt";

const CHECKLIST = [
  "attend our next recruitment challenge",
  "take part in our events and CTFs",
  "add to the community",
  "grow with us",
];

const NOTE = ["SAME PEOPLE.", "DIFFERENT PERSPECTIVE.", "A SAFER INTERNET."];

export default function JoinSection() {
  return (
    <section id="join" className="border-t border-line">
      <div className="mx-auto w-full max-w-6xl px-6 py-16 sm:px-10 sm:py-24">
        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2 border-b border-line pb-4">
          <span className="font-mono text-sm text-accent">
            root@d4rkc0de:~/join#
          </span>
          <span className="hidden font-mono text-xs tracking-widest text-muted md:inline">
            {"// LEARN / CONTRIBUTE / COMPETE / BE A PART OF IT"}
          </span>
        </div>

        <div className="mt-10 grid gap-10 lg:grid-cols-2 lg:gap-14">
          <div>
          <div className="mt-10 flex flex-wrap items-baseline gap-x-4 gap-y-2">
            <span className="font-mono text-xs tracking-widest text-muted">
              [ 05 ]
            </span>
            <h2 className="font-mono text-3xl leading-tight text-foreground sm:text-4xl">
              join us.
            </h2>
          </div>
            <p className="mt-5 max-w-xl font-mono text-sm leading-relaxed text-muted">
              We look for people who are curious about security, enjoy hard
              problems, and want to join a community that thinks the same way.
            </p>

            <ul className="mt-7 border-t border-line">
              {CHECKLIST.map((item, index) => (
                <li
                  key={item}
                  className="flex gap-4 border-b border-line py-2.5 font-mono text-sm text-foreground"
                >
                  <span className="text-accent">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <a
              href="#"
              className="mt-8 inline-block rounded-sm bg-accent px-7 py-2.5 font-mono text-sm text-black transition-opacity hover:opacity-85"
            >
              JOIN D4RKCODE
            </a>

            <p className="mt-6 font-mono text-xs leading-relaxed tracking-widest text-muted">
              {NOTE.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </p>
          </div>

          <div className="min-h-[300px] sm:min-h-[360px] lg:min-h-[440px]">
            <JoinArt />
          </div>
        </div>
      </div>
    </section>
  );
}
