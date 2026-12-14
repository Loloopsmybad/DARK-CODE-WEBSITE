"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSiteTheme } from "@/components/SiteThemeProvider";

const NAV_LINKS = [
  { label: "ABOUT", href: "/#about" },
  { label: "PAST EVENTS", href: "/#events" },
  { label: "TEAM", href: "/team" },
  { label: "BLOGS", href: "/blog" },
  { label: "CONTACT", href: "/contact" },
];

const SECTIONS = [
  { num: "00", label: "HOME HUB", href: "/#home" },
  { num: "01", label: "PAST EVENTS", href: "/#events" },
  { num: "02", label: "RESEARCH LOGS", href: "/#logs" },
  { num: "03", label: "JOIN NODE", href: "/#join" },
  { num: "04", label: "ABOUT PROTOCOL", href: "/#about" },
  { num: "*", label: "THE SWARM (MEMBERS)", href: "/team" },
  { num: "+", label: "BLOGS", href: "/blog" },
  { num: "@", label: "ESTABLISH CONNECTION", href: "/contact" },
];

export default function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const isHome = pathname === "/";
  const { theme, toggle } = useSiteTheme();

  return (
    <header className="relative z-40">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-background/80 to-transparent" />
      <div
        className={`relative mx-auto flex w-full items-center justify-between gap-4 px-6 py-4 sm:gap-6 sm:px-10 ${
          isHome ? "max-w-[100vw]" : "max-w-5xl"
        }`}
      >
        <Link
          href="/"
          className="shrink-0 font-mono text-base tracking-tight text-accent transition-opacity hover:opacity-80 sm:text-lg"
        >
          d4rkc0de
        </Link>

        <nav className="hidden items-center gap-1 rounded-full border border-line bg-background/30 p-1.5 shadow-[0_8px_30px_rgba(0,0,0,0.25)] backdrop-blur-xl md:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="rounded-full px-4 py-2 font-mono text-xs text-foreground/85 transition-colors hover:bg-foreground/10 hover:text-accent lg:px-5 lg:text-sm"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <button
            type="button"
            aria-pressed={theme === "light"}
            aria-label="Toggle site color mode"
            onClick={toggle}
            className="rounded-full border border-line bg-background/30 px-3 py-2 font-mono text-[10px] uppercase tracking-widest text-foreground backdrop-blur-xl transition-colors hover:border-accent hover:text-accent sm:px-4 sm:text-xs"
          >
            mode: {theme}
          </button>
          <button
            type="button"
            aria-expanded={menuOpen}
            aria-label="Toggle section index"
            onClick={() => setMenuOpen((v) => !v)}
            className="flex h-10 w-10 flex-col items-center justify-center gap-1.5 rounded-full border border-line bg-background/30 backdrop-blur-xl transition-colors hover:border-accent"
          >
            <span
              className={`block h-0.5 w-5 bg-foreground transition-transform ${menuOpen ? "translate-y-2 rotate-45" : ""}`}
            />
            <span
              className={`block h-0.5 w-5 bg-foreground transition-opacity ${menuOpen ? "opacity-0" : ""}`}
            />
            <span
              className={`block h-0.5 w-5 bg-foreground transition-transform ${menuOpen ? "-translate-y-2 -rotate-45" : ""}`}
            />
          </button>
          <Link
            href="/contact"
            className="hidden items-center gap-2 rounded-full border border-line bg-foreground/10 px-5 py-2 font-mono text-xs text-foreground backdrop-blur-xl transition-colors hover:border-accent hover:bg-accent hover:text-black sm:inline-flex sm:text-sm"
          >
            <span>contact us</span>
            <span aria-hidden="true">&rarr;</span>
          </Link>
        </div>
      </div>

      {menuOpen && (
        <>
          <div
            aria-hidden="true"
            onClick={() => setMenuOpen(false)}
            className="fixed inset-0 z-30"
          />
          <div className="absolute left-0 top-full w-full border-b border-line bg-panel shadow-2xl sm:left-auto sm:right-10 sm:w-80 sm:border-l">
          <div className="flex items-center justify-between border-b border-line bg-panel/60 px-4 py-2.5 font-mono text-[10px] uppercase tracking-widest text-muted">
            <span>{"// SYSTEM SECTIONS"}</span>
            <span className="text-accent">[INDEX LOCKED]</span>
          </div>
          {SECTIONS.map((section) => (
            <Link
              key={section.num}
              href={section.href}
              onClick={() => setMenuOpen(false)}
              className="flex items-center justify-between border-b border-line px-4 py-3.5 font-mono text-sm font-bold uppercase tracking-widest text-foreground transition-colors hover:bg-accent hover:text-black"
            >
              <span className="text-xs text-accent">{section.num}</span>
              <span>{section.label}</span>
            </Link>
          ))}
          <div className="bg-panel/40 p-4">
            <Link
              href="/#join"
              onClick={() => setMenuOpen(false)}
              className="flex items-center justify-center gap-2 bg-accent px-4 py-3 font-mono text-xs font-bold uppercase tracking-widest text-black transition-opacity hover:opacity-90"
            >
              <span>JOIN NODE TRANSMISSION</span>
              <span>&gt;&gt;</span>
            </Link>
          </div>
        </div>
        </>
      )}
    </header>
  );
}
