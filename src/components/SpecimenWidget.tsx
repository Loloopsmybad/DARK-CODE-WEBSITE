"use client";

import { useState } from "react";
import SpecimenArt from "@/components/SpecimenArt";

export default function SpecimenWidget() {
  const [open, setOpen] = useState(false);

  return (
    <div className="fixed bottom-4 left-4 z-40 flex flex-col items-start gap-3">
      {open && (
        <div
          id="specimen-widget-panel"
          className="max-h-[min(78vh,660px)] w-[min(94vw,470px)] overflow-y-auto overscroll-contain border border-line bg-background shadow-[0_10px_50px_rgba(0,0,0,0.75)]"
        >
          <SpecimenArt compact />
        </div>
      )}
      <button
        type="button"
        aria-expanded={open}
        aria-controls="specimen-widget-panel"
        aria-label={
          open ? "Close the extinct specimen viewer" : "Open the extinct specimen viewer"
        }
        onClick={() => setOpen((v) => !v)}
        className={`flex items-center gap-2 border px-4 py-2.5 font-mono text-xs transition-colors ${
          open
            ? "border-accent bg-accent text-black"
            : "border-line bg-panel text-accent hover:border-accent"
        }`}
      >
        <span aria-hidden="true" className="inline-block h-1.5 w-1.5 bg-current" />
        {open ? "[ close specimen ]" : "[ extinct specimens ]"}
      </button>
    </div>
  );
}
