"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export type SiteTheme = "dark" | "light";

const SiteThemeContext = createContext<{
  theme: SiteTheme;
  toggle: () => void;
}>({ theme: "dark", toggle: () => {} });

export const useSiteTheme = () => useContext(SiteThemeContext);

export default function SiteThemeProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [theme, setTheme] = useState<SiteTheme>("dark");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      if (localStorage.getItem("d4rk-site-theme") === "light") setTheme("light");
      setReady(true);
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    if (!ready) return;
    document.documentElement.classList.toggle("light-mode", theme === "light");
    localStorage.setItem("d4rk-site-theme", theme);
  }, [theme, ready]);

  const toggle = () =>
    setTheme((current) => (current === "light" ? "dark" : "light"));

  return (
    <SiteThemeContext.Provider value={{ theme, toggle }}>
      {children}
    </SiteThemeContext.Provider>
  );
}
