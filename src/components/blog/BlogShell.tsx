"use client";

import { useEffect, useState, type ReactNode } from "react";

export default function BlogShell({ children }: { children: ReactNode }) {
  const [light, setLight] = useState(false);
  const [backdrop, setBackdrop] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      setMounted(true);
      if (localStorage.getItem("d4rk-blog-theme") === "light") setLight(true);
      if (localStorage.getItem("d4rk-blog-backdrop") === "on") setBackdrop(true);
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  const toggle = () => {
    const next = !light;
    setLight(next);
    localStorage.setItem("d4rk-blog-theme", next ? "light" : "dark");
  };

  const toggleBackdrop = () => {
    const next = !backdrop;
    setBackdrop(next);
    localStorage.setItem("d4rk-blog-backdrop", next ? "on" : "off");
  };

  const shellClass = `blog-root min-h-screen text-foreground${
    backdrop ? "" : " bg-background"
  }${mounted && light && !backdrop ? " blog-light" : ""}`;

  return (
    <div className={shellClass}>
      <div className="border-b border-line">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-6 py-4 sm:px-10">
          <p className="truncate font-mono text-sm text-accent">
            root@d4rkc0de:~/blog#
          </p>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              aria-pressed={mounted && light}
              aria-label="Toggle blog color mode"
              onClick={toggle}
              className="border border-line px-3 py-1 font-mono text-xs uppercase tracking-widest text-foreground transition-colors hover:border-accent hover:text-accent"
            >
              {mounted && light ? "mode: light" : "mode: dark"}
            </button>
            <button
              type="button"
              aria-pressed={mounted && backdrop}
              aria-label="Toggle transparent backdrop"
              onClick={toggleBackdrop}
              className={`border px-3 py-1 font-mono text-xs uppercase tracking-widest transition-colors ${
                mounted && backdrop
                  ? "border-accent text-accent"
                  : "border-line text-foreground hover:border-accent hover:text-accent"
              }`}
            >
              {mounted && backdrop ? "backdrop: on" : "backdrop: off"}
            </button>
          </div>
        </div>
      </div>
      {children}
    </div>
  );
}
