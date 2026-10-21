"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { RESEARCH_LOGS } from "@/content/researchLogs";

export default function LogsSection() {
  const [selected, setSelected] = useState(0);
  const [typed, setTyped] = useState("");
  const typeRef = useRef<number | null>(null);
  const log = RESEARCH_LOGS[selected];

  useEffect(() => {
    if (typeRef.current) window.clearTimeout(typeRef.current);
    const raf = requestAnimationFrame(() => {
      setTyped("");
      let i = 0;
      const tick = () => {
        if (i < log.excerpt.length) {
          i += 1;
          setTyped(log.excerpt.slice(0, i));
          typeRef.current = window.setTimeout(tick, Math.random() * 15 + 8);
        }
      };
      typeRef.current = window.setTimeout(tick, 120);
    });
    return () => {
      cancelAnimationFrame(raf);
      if (typeRef.current) window.clearTimeout(typeRef.current);
    };
  }, [log.excerpt]);

  const select = useCallback((index: number) => setSelected(index), []);

  return (
    <section id="logs" className="mt-10 border-t border-line sm:mt-12">
      <div>
        <div className="mx-auto w-full max-w-6xl px-6 py-10 sm:px-10 sm:py-14">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="mb-3 font-mono text-xs font-bold text-accent">
                {"> ls -lA /var/log/d4rkc0de/"}
              </p>
              <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2">
                <span className="font-mono text-xs tracking-widest text-muted">
                  [ 04 ]
                </span>
                <h2 className="font-mono text-4xl font-bold leading-none tracking-tighter sm:text-6xl">
                  research <span className="text-accent">logs</span>
                </h2>
                <span className="hidden font-mono text-xs tracking-widest text-muted md:inline">
                  {"// WRITEUPS / CTF SOLUTIONS / RESEARCH"}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2 font-mono text-xs uppercase text-muted">
              <span className="h-2 w-2 animate-pulse rounded-full bg-accent" />
              <span>4 DISCLOSED ENTRIES // BUFFER READY</span>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto grid w-full max-w-[1600px] grid-cols-1 lg:grid-cols-12">
        <div className="flex min-h-[260px] flex-col border-b border-line bg-panel/60 lg:col-span-5 lg:border-b-0 lg:border-r xl:col-span-4">
          <div className="flex shrink-0 items-center justify-between border-b border-line bg-panel px-4 py-3">
            <span className="font-mono text-[10px] font-bold text-accent">
              {"> /var/log/d4rkc0de/"}
            </span>
            <span className="font-mono text-[10px] text-muted">[PANE 0]</span>
          </div>
          <div className="flex-grow space-y-1 overflow-y-auto p-4 font-mono text-xs sm:text-sm">
            {RESEARCH_LOGS.map((entry, index) => (
              <button
                key={entry.id}
                type="button"
                onClick={() => select(index)}
                onMouseEnter={() => select(index)}
                className={`flex w-full items-center justify-between px-3 py-2 text-left transition-colors ${
                  selected === index
                    ? "bg-accent text-black"
                    : "text-foreground hover:bg-accent hover:text-black"
                }`}
              >
                <span className="flex items-center gap-4">
                  <span
                    className={`text-xs ${selected === index ? "text-black/70" : "text-muted"}`}
                  >
                    {entry.perms}
                  </span>
                  <span
                    className={`w-12 text-xs ${selected === index ? "text-black/70" : "text-muted"}`}
                  >
                    {entry.date}
                  </span>
                  <span className="font-bold">{entry.id}</span>
                </span>
                <span
                  className={`hidden text-[10px] md:block ${selected === index ? "text-black/70" : "text-muted"}`}
                >
                  {entry.title.length > 25
                    ? entry.title.slice(0, 25) + "..."
                    : entry.title}
                </span>
              </button>
            ))}
          </div>
          <div className="flex justify-between border-t border-line bg-panel px-3 py-2.5 font-mono text-[10px] text-muted">
            <span>4 RESEARCH ENTRIES</span>
            <span className="text-accent">READ_ACCESS: GRANTED</span>
          </div>
        </div>

        <div className="flex min-h-[400px] flex-col bg-black/60 lg:col-span-7 xl:col-span-8">
          <div className="flex shrink-0 items-center justify-between border-b border-line bg-panel px-4 py-3">
            <span className="font-mono text-[10px] font-bold text-foreground">
              {"> cat " + log.id}
            </span>
            <span className="font-mono text-[10px] text-accent">[PANE 1]</span>
          </div>
          <div className="flex flex-grow flex-col overflow-y-auto p-6 sm:p-10">
            <pre className="mb-8 hidden select-none font-mono text-[10px] leading-none text-accent sm:block">
              {log.art}
            </pre>
            <div className="max-w-2xl font-mono">
              <div className="mb-4 flex flex-wrap gap-3 text-xs font-bold tracking-widest text-accent">
                {log.tags.map((tag) => (
                  <span key={tag}>[ {tag} ]</span>
                ))}
              </div>
              <h3 className="mb-6 text-2xl font-bold uppercase tracking-tighter text-foreground sm:text-3xl">
                {log.title}
              </h3>
              <p className="min-h-[80px] text-sm leading-relaxed text-muted">
                {typed}
                <span className="animate-hexdump-blink text-accent">█</span>
              </p>
              <Link
                href={`/blog/${log.slug}`}
                className="mt-8 inline-flex items-center gap-2 border border-line px-6 py-3 font-mono text-xs font-bold uppercase text-foreground transition-colors hover:border-accent hover:bg-accent hover:text-black"
              >
                <span>EXECUTE READ</span>
                <span className="text-accent">&gt;</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
