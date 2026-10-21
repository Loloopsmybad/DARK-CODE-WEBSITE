import AboutScene from "@/components/AboutScene";

const DOMAINS = [
  { name: "WEB", text: "Web exploitation, application security, and modern web technology." },
  { name: "PWN", text: "Binary exploitation, memory corruption, and low-level systems." },
  { name: "REV", text: "Reverse engineering, malware analysis, and decompilation." },
  { name: "CRYPTO", text: "Modern and classic cryptography, protocols, and their weaknesses." },
  { name: "FORENSICS", text: "Digital forensics, incident response, and artifact analysis." },
  { name: "OSINT", text: "Open-source intelligence, reconnaissance, and data investigation." },
];

export default function AboutSection() {
  return (
    <section id="about" className="flex flex-col">
      <div className="mx-auto w-full max-w-6xl px-6 py-16 sm:px-10 sm:py-24">
        <p className="font-mono text-sm text-accent">root@d4rkc0de:~/about# cat readme.txt</p>
        <div className="mt-6 flex flex-wrap items-baseline gap-x-4 gap-y-2">
          <span className="font-mono text-xs tracking-widest text-muted">
            [ 01 ]
          </span>
          <h2 className="font-mono text-3xl leading-tight text-foreground sm:text-5xl">
            we are <span className="text-accent">d4rkc0de</span>
            <br />
            the cybersecurity club @ iiit-delhi.
          </h2>
          <span className="hidden font-mono text-xs tracking-widest text-muted md:inline">
            {"// WHO WE ARE / WHAT WE DO"}
          </span>
        </div>
        <p className="mt-6 max-w-2xl font-mono text-sm leading-relaxed text-muted">
          we break things, write them up, and ship tools. ctf players, malware
          nerds, webapp gremlins — new blood welcome. hover a figure below to
          reveal the real fresco — every face in the crowd is one of ours.
        </p>
      </div>

      <AboutScene />

      <div className="mx-auto w-full max-w-6xl px-6 py-16 sm:px-10 sm:py-20">
        <div className="border-b border-line pb-4">
          <p className="font-mono text-xs tracking-widest text-muted">
            [ domains ]
          </p>
          <h2 className="mt-2 font-mono text-2xl text-foreground">
            where we dig.
          </h2>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {DOMAINS.map(({ name, text }, i) => (
            <div key={name} className="border border-line bg-panel p-5">
              <p className="font-mono text-[11px] uppercase tracking-widest text-muted">
                {`[ ${String(i + 1).padStart(2, "0")} ]`}
              </p>
              <h3 className="mt-2 font-mono text-lg text-accent">{name}</h3>
              <p className="mt-2 font-mono text-sm leading-snug text-muted">
                {text}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="mx-auto w-full max-w-6xl px-6 pb-16 sm:px-10 sm:pb-20">
        <div className="grid gap-8 sm:grid-cols-3">
          <div className="border border-line bg-panel p-5">
            <p className="font-mono text-[11px] uppercase tracking-widest text-muted">
              01 / learn
            </p>
            <p className="mt-2 font-mono text-sm leading-relaxed text-foreground">
              weekly sessions — binary exploitation, web, crypto, forensics.
            </p>
          </div>
          <div className="border border-line bg-panel p-5">
            <p className="font-mono text-[11px] uppercase tracking-widest text-muted">
              02 / compete
            </p>
            <p className="mt-2 font-mono text-sm leading-relaxed text-foreground">
              internal and inter-college ctfs, all year round.
            </p>
          </div>
          <div className="border border-line bg-panel p-5">
            <p className="font-mono text-[11px] uppercase tracking-widest text-muted">
              03 / build
            </p>
            <p className="mt-2 font-mono text-sm leading-relaxed text-foreground">
              tools, writeups, and open source — or break ours first.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
