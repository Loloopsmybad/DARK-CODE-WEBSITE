"use client";

import { useEffect, useRef } from "react";
import { useCursor } from "@/components/CursorProvider";
import { useSiteTheme } from "@/components/SiteThemeProvider";

const PROMPT = "root@d4rkc0de:~#";
const HEAD_1 = "a single vulnerability";
const HEAD_2 = "is all it takes.";

function paintText(
  c: CanvasRenderingContext2D,
  w: number,
  h: number,
  light: boolean,
) {
  c.clearRect(0, 0, w, h);
  c.textAlign = "center";
  c.textBaseline = "middle";

  const avail = Math.min(w * 0.6, 980);
  const headSize = Math.max(14, Math.min(avail / (HEAD_1.length * 0.602), h * 0.2));
  const promptSize = Math.max(10, headSize * 0.32);
  const cx = w / 2;
  const cy = h * 0.5;
  const gap = headSize * 1.28;

  c.fillStyle = light ? "#0f9d45" : "#1fc95d";
  c.font = `500 ${promptSize}px monospace`;
  c.fillText(PROMPT, cx, cy - gap - promptSize * 0.75);

  c.fillStyle = light ? "#171717" : "#fafafa";
  c.font = `800 ${headSize}px monospace`;
  c.fillText(HEAD_1, cx, cy - gap * 0.45);
  c.fillText(HEAD_2, cx, cy + gap * 0.45);
}

export default function HeroFx() {
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { enabled: cursorOn, setEnabled: setCursorOn } = useCursor();
  const { theme } = useSiteTheme();
  const light = theme === "light";

  useEffect(() => {
    const box = boxRef.current;
    const canvas = canvasRef.current;
    if (!box || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const draw = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.round(box.clientWidth * dpr));
      const h = Math.max(1, Math.round(box.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      paintText(ctx, w, h, light);
    };

    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(box);
    return () => ro.disconnect();
  }, [light]);

  return (
    <section id="home">
      <div
        ref={boxRef}
        className="relative min-h-[100svh] w-full overflow-hidden"
      >
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="absolute inset-0 h-full w-full"
        />
        <h1 className="sr-only">
          {PROMPT} {HEAD_1} {HEAD_2}
        </h1>
      </div>

      <div className="border-t border-line">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-6 sm:px-10">
          <p className="font-mono text-sm text-accent">
            root@d4rkc0de:~#
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-pressed={cursorOn}
              aria-label="Toggle custom cursor"
              onClick={() => setCursorOn(!cursorOn)}
              className={`relative h-[19px] w-[38px] shrink-0 border transition-colors ${
                cursorOn
                  ? "border-accent bg-accent"
                  : "border-line bg-transparent"
              }`}
            >
              <span
                className={`absolute top-[3px] block h-[13px] w-[13px] transition-all duration-200 ${
                  cursorOn ? "left-[22px] bg-black" : "left-[3px] bg-foreground"
                }`}
              />
            </button>
            <span className="font-mono text-sm text-foreground opacity-70">
              cursor
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
