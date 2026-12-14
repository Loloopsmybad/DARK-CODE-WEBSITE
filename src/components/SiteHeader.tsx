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
    <header className="relative z-40 border-b border-line bg-background/85 backdrop-blur-sm">
      <div
        className={`mx-auto flex w-full items-center justify-between gap-4 px-6 py-3 transition-[max-width] duration-500 ease-[cubic-bezier(0.65,0,0.35,1)] will-change-[max-width] sm:gap-6 sm:px-10 ${
          isHome ? "max-w-[100vw]" : "max-w-5xl"
        }`}
      >
        <Link
          href="/"
          className="font-mono text-base tracking-tight text-accent transition-opacity hover:opacity-80 sm:text-lg"
        >
          d4rkc0de
        </Link>

        <nav className="hidden items-center gap-8 md:flex lg:gap-10">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="font-mono text-sm text-foreground/85 transition-colors hover:text-accent sm:text-base"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-3 sm:gap-4">
          <button
            type="button"
            aria-pressed={theme === "light"}
            aria-label="Toggle site color mode"
            onClick={toggle}
            className="border border-line px-2 py-1 font-mono text-[10px] uppercase tracking-widest text-foreground transition-colors hover:border-accent hover:text-accent sm:px-3 sm:text-xs"
          >
            mode: {theme}
          </button>
          <button
            type="button"
            aria-expanded={menuOpen}
            aria-label="Toggle section index"
            onClick={() => setMenuOpen((v) => !v)}
            className="flex h-9 w-9 flex-col items-center justify-center gap-1.5 border border-line transition-colors hover:border-accent"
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
            href="/#join"
            className="rounded-sm bg-accent px-4 py-1.5 font-mono text-sm text-black transition-opacity hover:opacity-85 sm:px-6 sm:py-2 sm:text-base"
          >
            join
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
