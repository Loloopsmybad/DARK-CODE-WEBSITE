"use client";

import { useEffect, useState } from "react";
import type { LogSection } from "@/content/researchLogs";

function JagConnector() {
  return (
    <svg
      aria-hidden="true"
      width="10"
      height="22"
      viewBox="0 0 10 22"
      className="absolute -left-4 top-0 text-line"
    >
      <path
        d="M1 0 V6 L6 12 V22"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
      />
    </svg>
  );
}

export default function BlogToc({ sections }: { sections: LogSection[] }) {
  const [active, setActive] = useState(sections[0]?.id ?? "");

  useEffect(() => {
    const ids = sections.flatMap((s) => [
      s.id,
      ...(s.subs ?? []).map((sub) => sub.id),
    ]);
    const els = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => !!el);
    if (!els.length) return;

    let raf = 0;
    const update = () => {
      raf = 0;
      const line = 70;
      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 2;

      let current = els[0].id;
      for (const el of els) {
        if (el.getBoundingClientRect().top <= line) current = el.id;
      }
      if (atBottom) current = els[els.length - 1].id;
      setActive(current);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [sections]);

  return (
    <nav
      aria-label="Table of contents"
      className="sticky top-6 hidden w-64 shrink-0 self-start lg:block"
    >
      <p className="mb-4 border-b border-line pb-2 font-mono text-xs font-bold uppercase tracking-widest text-muted">
        Table of Contents
      </p>
      <ul className="space-y-1.5 font-mono text-sm">
        {sections.map((section) => {
          const sectionActive = active === section.id;
          const subActive = (section.subs ?? []).some(
            (sub) => sub.id === active,
          );
          return (
            <li key={section.id}>
              <a
                href={`#${section.id}`}
                onClick={() => setActive(section.id)}
                className={`block border-l-2 py-0.5 pl-3 transition-colors ${
                  sectionActive || subActive
                    ? "border-accent font-bold text-foreground"
                    : "border-transparent text-muted hover:text-foreground"
                }`}
              >
                {section.heading}
              </a>
              {section.subs && section.subs.length > 0 && (
                <ul className="mt-1 space-y-1.5">
                  {section.subs.map((sub) => (
                    <li key={sub.id} className="relative pl-6">
                      <JagConnector />
                      <a
                        href={`#${sub.id}`}
                        onClick={() => setActive(sub.id)}
                        className={`block py-0.5 transition-colors ${
                          active === sub.id
                            ? "font-bold text-foreground"
                            : "text-muted hover:text-foreground"
                        }`}
                      >
                        {sub.heading}
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
