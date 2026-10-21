"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

type CursorCtx = {
  enabled: boolean;
  setEnabled: (v: boolean) => void;
};

const CursorContext = createContext<CursorCtx>({
  enabled: false,
  setEnabled: () => {},
});

export function useCursor() {
  return useContext(CursorContext);
}

export default function CursorProvider({ children }: { children: ReactNode }) {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      if (localStorage.getItem("d4rk-cursor") === "on") setEnabled(true);
    });
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("wasp-cursor-on", enabled);
  }, [enabled]);

  return (
    <CursorContext.Provider
      value={{
        enabled,
        setEnabled: (v) => {
          setEnabled(v);
          localStorage.setItem("d4rk-cursor", v ? "on" : "off");
        },
      }}
    >
      {children}
    </CursorContext.Provider>
  );
}
