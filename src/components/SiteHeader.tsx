"use client";

import { useEffect, useState } from "react";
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

const GLASS_PILL =
  "border border-line bg-foreground/10 shadow-[0_8px_30px_rgba(0,0,0,0.18)] backdrop-blur-xl";

export default function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [hash, setHash] = useState("");
  const [glass, setGlass] = useState(true);
  const isHome = pathname === "/";
  const { theme, toggle } = useSiteTheme();

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      if (localStorage.getItem("d4rk-glass-header") === "off") setGlass(false);
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  const toggleGlass = () => {
    const next = !glass;
    setGlass(next);
    localStorage.setItem("d4rk-glass-header", next ? "on" : "off");
  };

  const pill = glass
    ? GLASS_PILL
    : "border-0 bg-transparent shadow-none backdrop-blur-none";
  const radius = glass ? "rounded-full" : "rounded-none";

  useEffect(() => {
    let last = window.scrollY;
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      const delta = y - last;
      if (y > 80 && delta > 6) setHidden(true);
      else if (delta < -4) setHidden(false);
      last = y;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      setHidden(false);
      setMenuOpen(false);
      setHash(window.location.hash);
    });
    const onHashChange = () => setHash(window.location.hash);
    window.addEventListener("hashchange", onHashChange);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("hashchange", onHashChange);
    };
  }, [pathname]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ease-out ${
        hidden ? "-translate-y-full" : "translate-y-0"
      } ${
        glass ? "" : "border-b border-line bg-background/90 backdrop-blur-sm"
      }`}
    >
      <div
        className={`relative mx-auto grid w-full grid-cols-[1fr_auto_1fr] items-center gap-4 px-6 transition-[max-width,padding] duration-500 ease-[cubic-bezier(0.65,0,0.35,1)] sm:gap-6 sm:px-10 ${
          isHome ? "max-w-[100vw] py-4" : "max-w-5xl py-3"
        }`}
      >
        <Link
          href="/"
          onClick={() => setHash("")}
          className="justify-self-start shrink-0 font-mono text-base tracking-tight text-accent transition-opacity hover:opacity-80 sm:text-lg"
        >
          d4rkc0de
        </Link>

        <nav className={`hidden shrink-0 justify-self-center items-center gap-1 transition-all duration-300 ease-out md:flex ${glass ? "p-1" : "p-0"} ${radius} ${pill}`}>
          {NAV_LINKS.map((link) => {
            const hashLink = link.href.startsWith("/#");
            const active = hashLink
              ? isHome && hash === link.href.slice(1)
              : pathname === link.href ||
                (link.href === "/blog" && pathname.startsWith("/blog/"));
            return (
              <Link
                key={link.label}
                href={link.href}
                onClick={() => hashLink && setHash(link.href.slice(1))}
                className={`whitespace-nowrap ${radius} px-5 py-1.5 font-mono text-xs transition-colors lg:px-8 lg:text-sm ${
                  active
                    ? glass
                      ? "bg-accent/20 text-accent"
                      : "text-accent underline underline-offset-4"
                    : `text-foreground/85 hover:text-accent ${
                        glass ? "hover:bg-foreground/10" : ""
                      }`
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex shrink-0 justify-self-end items-center gap-2 sm:gap-3">
          <button
            type="button"
            aria-pressed={glass}
            aria-label="Toggle glass header"
            onClick={toggleGlass}
            className={`px-2 py-2 font-mono text-[10px] uppercase tracking-widest text-foreground transition-all duration-300 hover:border-accent hover:text-accent sm:px-3 ${radius} ${pill}`}
          >
            glass
          </button>
          <button
            type="button"
            aria-pressed={theme === "light"}
            aria-label="Toggle site color mode"
            onClick={toggle}
            className={`flex h-10 w-10 items-center justify-center text-foreground transition-all duration-300 hover:border-accent hover:text-accent ${radius} ${pill}`}
          >
            {theme === "light" ? (
              <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="text-amber-500">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
              </svg>
            ) : (
              <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-slate-100">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            )}
          </button>
          <button
            type="button"
            aria-expanded={menuOpen}
            aria-label="Toggle section index"
            onClick={() => setMenuOpen((v) => !v)}
            className={`flex h-10 w-10 flex-col items-center justify-center gap-1.5 transition-all duration-300 hover:border-accent ${radius} ${pill}`}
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
            className={`hidden items-center gap-2 whitespace-nowrap px-5 py-2 font-mono text-xs text-foreground transition-all duration-300 ease-out hover:text-black sm:inline-flex sm:text-sm ${radius} ${glass ? GLASS_PILL : "border-0 bg-transparent hover:bg-accent"}`}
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
          <div
            className={
              glass
                ? "absolute left-4 right-4 top-full overflow-hidden rounded-2xl border border-line bg-background/50 p-2 shadow-[0_20px_60px_rgba(0,0,0,0.45)] backdrop-blur-2xl sm:left-auto sm:right-10 sm:w-80"
                : "absolute left-0 top-full w-full border-b border-line bg-panel shadow-2xl sm:left-auto sm:right-10 sm:w-80 sm:border-l"
            }
          >
            <div
              className={`flex items-center justify-between px-4 py-2.5 font-mono text-[10px] uppercase tracking-widest text-muted ${
                glass ? "rounded-xl bg-foreground/5" : "border-b border-line bg-panel/60"
              }`}
            >
              <span>{"// SYSTEM SECTIONS"}</span>
              <span className="text-accent">[INDEX LOCKED]</span>
            </div>
            <div className={glass ? "mt-1 space-y-0.5" : ""}>
              {SECTIONS.map((section) => (
                <Link
                  key={section.num}
                  href={section.href}
                  onClick={() => setMenuOpen(false)}
                  className={`flex items-center justify-between px-4 py-3 font-mono text-sm font-bold uppercase tracking-widest text-foreground transition-colors ${
                    glass
                      ? "rounded-xl hover:bg-foreground/10 hover:text-accent"
                      : "border-b border-line hover:bg-accent hover:text-black"
                  }`}
                >
                  <span className="text-xs text-accent">{section.num}</span>
                  <span>{section.label}</span>
                </Link>
              ))}
            </div>
            <div className={glass ? "mt-1 p-1" : "bg-panel/40 p-4"}>
              <Link
                href="/#join"
                onClick={() => setMenuOpen(false)}
                className={`flex items-center justify-center gap-2 bg-accent px-4 py-3 font-mono text-xs font-bold uppercase tracking-widest text-black transition-opacity hover:opacity-90 ${
                  glass ? "rounded-xl" : "rounded-none"
                }`}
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
