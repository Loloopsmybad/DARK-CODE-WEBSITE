"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { FIGURE_NAMES, IMG_H, IMG_W, POLYS } from "@/lib/figures";

const IMG = "/fresco-figures.jpg";
const RAMP = " .`,:;-~+=!|ixrtfjlcv%$@#";
const BOX_W = 152;
const BOX_H = 110;
const INTRO_DURATION = 3.4;
const DEFAULT_FX = (935 - BOX_W / 2) / IMG_W;
const DEFAULT_FY = (600 - BOX_H / 2) / IMG_H;

type Style = "blue" | "color" | "mono";

type Grid = {
  W: number;
  H: number;
  cell: number;
  cols: number;
  rows: number;
  lum: Float32Array;
  col: string[];
  fig: Uint8Array;
};

const area = (p: [number, number][]) =>
  Math.abs(
    p.reduce((sum, [x, y], i) => {
      const [u, v] = p[(i + 1) % p.length];
      return sum + x * v - u * y;
    }, 0),
  ) / 2;

const FIGURE_ORDER = FIGURE_NAMES.map((_, i) => i).sort(
  (a, b) => area(POLYS[FIGURE_NAMES[b]]) - area(POLYS[FIGURE_NAMES[a]]),
);

const hash = (x: number, y: number, t: number) => {
  const s = Math.sin(x * 12.9898 + y * 78.233 + t * 43.7) * 43758.5453;
  return s - Math.floor(s);
};

function inside(p: [number, number][], x: number, y: number) {
  let c = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [xi, yi] = p[i];
    const [xj, yj] = p[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}

function Slider({
  label,
  value,
  min,
  max,
  step,
  suffix,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  suffix?: string;
  onChange: (v: number) => void;
}) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div className="group flex items-center gap-[17px]">
      <span className="min-w-0 flex-1 truncate font-mono text-sm text-foreground opacity-70 transition-opacity group-hover:opacity-95">
        {label}
      </span>
      <span className="w-12 shrink-0 text-right font-mono text-xs text-muted">
        {value}
        {suffix ?? ""}
      </span>
      <div className="relative h-[9px] w-[130px] shrink-0">
        <span
          className="absolute inset-x-0 top-[3px] block h-[3px]"
          style={{ background: "rgba(255,255,255,0.12)" }}
        />
        <span
          className="absolute left-0 top-[3px] block h-[3px] bg-foreground"
          style={{ width: `${pct}%` }}
        />
        <span
          className="absolute top-0 block h-[9px] w-[9px] bg-foreground"
          style={{ left: `calc(${pct}% - 4.5px)` }}
        />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          aria-label={label}
          onChange={(e) => onChange(Number(e.target.value))}
          className="absolute left-0 top-[-8px] h-[25px] w-full cursor-pointer appearance-none bg-transparent opacity-0"
        />
      </div>
    </div>
  );
}

function CheckRow({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-3 font-mono text-sm text-foreground opacity-70 transition-opacity hover:opacity-95">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        style={{ accentColor: "var(--accent)" }}
        className="h-[15px] w-[15px] shrink-0"
      />
      {label}
    </label>
  );
}

export default function AboutScene() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const fullRef = useRef<HTMLCanvasElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const gridRef = useRef<Grid | null>(null);
  const revealRef = useRef<Float32Array | null>(null);
  const originRef = useRef<[number, number][] | null>(null);
  const hoverRef = useRef(0);
  const mixRef = useRef(0);
  const introStartRef = useRef<number | null>(null);
  const visibleRef = useRef(true);
  const reducedRef = useRef(false);
  const fracRef = useRef({ fx: DEFAULT_FX, fy: DEFAULT_FY });
  const grabRef = useRef<{ dx: number; dy: number } | null>(null);
  const [panelOpen, setPanelOpen] = useState(false);
  const [asciiOn, setAsciiOn] = useState(true);
  const [cell, setCell] = useState(16);
  const [tint, setTint] = useState(0);
  const [style, setStyle] = useState<Style>("color");
  const [outlines, setOutlines] = useState(false);
  const [only, setOnly] = useState(false);
  const [ready, setReady] = useState(false);

  const cellRef = useRef(cell);
  const paramsRef = useRef({ asciiOn, cell, style, outlines, only });

  useEffect(() => {
    paramsRef.current = { asciiOn, cell, style, outlines, only };
    cellRef.current = cell;
  }, [asciiOn, cell, style, outlines, only]);

  const layoutBox = useCallback(() => {
    const el = wrapRef.current;
    const box = boxRef.current;
    if (!el || !box) return;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    let x = fracRef.current.fx * rect.width;
    let y = fracRef.current.fy * rect.height;
    x = Math.min(Math.max(x, 0), Math.max(0, rect.width - BOX_W));
    y = Math.min(Math.max(y, 0), Math.max(0, rect.height - BOX_H));
    box.style.left = `${x}px`;
    box.style.top = `${y}px`;
    box.style.backgroundPosition = `${-x}px ${-y}px`;
    box.style.backgroundSize = `${rect.width}px ${rect.height}px`;
  }, []);

  const rebuild = useCallback(() => {
    const el = wrapRef.current;
    const img = imgRef.current;
    const canvas = fullRef.current;
    if (!el || !img || !canvas) return;
    const rect = el.getBoundingClientRect();
    const W = Math.round(rect.width);
    const H = Math.round(rect.height);
    if (W === 0 || H === 0) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cellSize = cellRef.current;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const cols = Math.ceil(W / cellSize);
    const rows = Math.ceil(H / cellSize);
    const sample = document.createElement("canvas");
    sample.width = cols;
    sample.height = rows;
    const g = sample.getContext("2d", { willReadFrequently: true });
    if (!g) return;
    g.drawImage(img, 0, 0, cols, rows);
    const data = g.getImageData(0, 0, cols, rows).data;
    const lum = new Float32Array(cols * rows);
    const col = new Array<string>(cols * rows);
    const fig = new Uint8Array(cols * rows);
    for (let i = 0; i < cols * rows; i++) {
      lum[i] =
        (0.299 * data[i * 4] + 0.587 * data[i * 4 + 1] + 0.114 * data[i * 4 + 2]) / 255;
      col[i] = `rgb(${data[i * 4]},${data[i * 4 + 1]},${data[i * 4 + 2]})`;
    }
    const kx = IMG_W / W;
    const ky = IMG_H / H;
    for (const figureIndex of FIGURE_ORDER) {
      const poly = POLYS[FIGURE_NAMES[figureIndex]];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (inside(poly, (c + 0.5) * cellSize * kx, (r + 0.5) * cellSize * ky)) {
            fig[r * cols + c] = figureIndex + 1;
          }
        }
      }
    }
    if (!revealRef.current) revealRef.current = new Float32Array(FIGURE_NAMES.length + 1);
    if (!originRef.current) {
      originRef.current = Array.from(
        { length: FIGURE_NAMES.length + 1 },
        () => [0, 0] as [number, number],
      );
    }
    gridRef.current = { W, H, cell: cellSize, cols, rows, lum, col, fig };
  }, []);

  useEffect(() => {
    reducedRef.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let cancelled = false;
    const img = new Image();
    img.src = IMG;
    img
      .decode()
      .then(() => {
        if (cancelled) return;
        imgRef.current = img;
        rebuild();
        introStartRef.current = performance.now();
        setReady(true);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [rebuild]);

  useEffect(() => {
    if (!ready) return;
    const timer = window.setTimeout(rebuild, 80);
    return () => window.clearTimeout(timer);
  }, [cell, ready, rebuild]);

  useEffect(() => {
    if (!ready) return;
    let raf = 0;
    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      const grid = gridRef.current;
      const canvas = fullRef.current;
      const reveal = revealRef.current;
      const origin = originRef.current;
      if (!grid || !canvas || !reveal || !origin || !visibleRef.current) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const params = paramsRef.current;
      const { W, H, cell: cellSize, cols, rows, lum, col, fig } = grid;
      const reduced = reducedRef.current;
      const hover = hoverRef.current;

      const target = params.asciiOn ? 1 : 0;
      if (reduced) {
        mixRef.current = target;
      } else {
        const mix = mixRef.current + (target - mixRef.current) * 0.14;
        mixRef.current = Math.abs(mix - target) < 0.005 ? target : mix;
      }
      const m = mixRef.current;

      for (let f = 1; f < reveal.length; f++) {
        reveal[f] = reduced
          ? hover === f
            ? 1.4
            : 0
          : Math.max(0, Math.min(1.4, reveal[f] + (hover === f ? 0.07 : -0.035)));
      }

      const t = introStartRef.current == null ? -1 : (now - introStartRef.current) / 1000;
      const introActive = !reduced && t >= 0 && t < INTRO_DURATION + 1;
      const introDone = reduced || t >= INTRO_DURATION + 1;
      const front = (t / INTRO_DURATION) * (cols + rows * 0.5 + 40) - 20;
      const diag = Math.hypot(cols, rows) * 0.35;
      const flick = Math.floor(now / 110);

      ctx.clearRect(0, 0, W, H);
      ctx.font = `bold ${cellSize * 1.05}px ui-monospace, Menlo, Consolas, monospace`;
      ctx.textBaseline = "middle";
      ctx.textAlign = "center";

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const i = r * cols + c;
          const f = fig[i];
          let revealed = 0;
          if (f > 0 && reveal[f] > 0) {
            const o = origin[f];
            const d = Math.hypot(c - o[0], r - o[1]) / diag;
            revealed = Math.max(0, Math.min(1, (reveal[f] - d * 0.8) * 3));
          }
          let a = 0;
          if (m > 0.01) {
            const covered = introDone ? 1 : introActive && c + r * 0.5 <= front ? 1 : 0;
            a = m * covered * (1 - revealed);
          }
          if (m < 0.99) a = Math.max(a, (1 - m) * revealed);
          if (introActive) {
            const dd = Math.abs(c + r * 0.5 - front);
            const sweep =
              Math.exp(-(dd * dd) / (2 * 14 * 14)) *
              (0.5 + 0.8 * hash(c, r, Math.floor(now / 90))) *
              (0.5 + 0.5 * (Math.sin(r * 0.25 + t * 3) * 0.5 + 0.5));
            a = Math.max(a, sweep);
          }
          if (a < 0.03) continue;
          a = Math.min(1, a * 1.4);
          const ch = RAMP[
            !reduced && hash(c, r, flick) < 0.12
              ? Math.floor(Math.random() * RAMP.length)
              : Math.floor(lum[i] * (RAMP.length - 1))
          ];
          const x = c * cellSize;
          const y = r * cellSize;
          ctx.globalAlpha = a;
          if (params.only) {
            ctx.fillStyle = "#000";
            ctx.fillText(ch, x + cellSize / 2 + 1, y + cellSize / 2 + 2);
            ctx.fillStyle = "#fff";
            ctx.fillText(ch, x + cellSize / 2, y + cellSize / 2 + 1);
          } else if (params.style === "blue") {
            ctx.fillStyle = "#1a4dff";
            ctx.fillRect(x, y, cellSize, cellSize);
            ctx.fillStyle = "#fff";
            ctx.fillText(ch, x + cellSize / 2, y + cellSize / 2 + 1);
          } else {
            ctx.fillStyle = "rgba(8,8,8,.9)";
            ctx.fillRect(x, y, cellSize, cellSize);
            ctx.fillStyle = params.style === "color" ? col[i] : "#f0f0f0";
            ctx.fillText(ch, x + cellSize / 2, y + cellSize / 2 + 1);
          }
        }
      }
      ctx.globalAlpha = 1;

      if (params.outlines) {
        const s = W / IMG_W;
        ctx.lineWidth = 2;
        ctx.strokeStyle = "#ff3b3b";
        for (const name of FIGURE_NAMES) {
          const poly = POLYS[name];
          ctx.beginPath();
          poly.forEach(([px, py], j) =>
            j ? ctx.lineTo(px * s, py * s) : ctx.moveTo(px * s, py * s),
          );
          ctx.closePath();
          ctx.stroke();
        }
      }
    };
    raf = requestAnimationFrame(draw);
    const io = new IntersectionObserver(
      ([entry]) => {
        visibleRef.current = entry.isIntersecting;
      },
      { threshold: 0.02 },
    );
    if (wrapRef.current) io.observe(wrapRef.current);
    return () => {
      window.cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [ready]);

  useLayoutEffect(() => {
    layoutBox();
    const el = wrapRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    let timer = 0;
    const ro = new ResizeObserver(() => {
      layoutBox();
      window.clearTimeout(timer);
      timer = window.setTimeout(rebuild, 120);
    });
    ro.observe(el);
    return () => {
      window.clearTimeout(timer);
      ro.disconnect();
    };
  }, [layoutBox, rebuild]);

  const onBoxPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = wrapRef.current;
    const box = boxRef.current;
    if (!el || !box) return;
    const rect = el.getBoundingClientRect();
    const x = Math.min(
      Math.max(fracRef.current.fx * rect.width, 0),
      Math.max(0, rect.width - BOX_W),
    );
    const y = Math.min(
      Math.max(fracRef.current.fy * rect.height, 0),
      Math.max(0, rect.height - BOX_H),
    );
    grabRef.current = { dx: e.clientX - rect.left - x, dy: e.clientY - rect.top - y };
    box.setPointerCapture(e.pointerId);
  };

  const onBoxPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const grab = grabRef.current;
    const el = wrapRef.current;
    if (!grab || !el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const x = Math.min(
      Math.max(e.clientX - rect.left - grab.dx, 0),
      Math.max(0, rect.width - BOX_W),
    );
    const y = Math.min(
      Math.max(e.clientY - rect.top - grab.dy, 0),
      Math.max(0, rect.height - BOX_H),
    );
    fracRef.current = { fx: x / rect.width, fy: y / rect.height };
    layoutBox();
  };

  const onBoxPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    grabRef.current = null;
    boxRef.current?.releasePointerCapture(e.pointerId);
  };

  const onWrapPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = wrapRef.current;
    const grid = gridRef.current;
    if (!el || !grid) return;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const c = Math.floor((e.clientX - rect.left) / grid.cell);
    const r = Math.floor((e.clientY - rect.top) / grid.cell);
    const f =
      c >= 0 && r >= 0 && c < grid.cols && r < grid.rows ? grid.fig[r * grid.cols + c] : 0;
    if (f && f !== hoverRef.current && originRef.current) originRef.current[f] = [c, r];
    hoverRef.current = f;
  };

  const togglePanel = () => {
    if (!panelOpen) setAsciiOn(true);
    setPanelOpen((v) => !v);
  };

  return (
    <section className="border-t border-line">
      <div className="mx-auto w-full max-w-6xl px-6 pt-8 sm:px-10 sm:pt-10">
        <div className="flex items-center justify-between gap-4 border-b border-line pb-4">
          <p className="font-mono text-sm text-accent">root@d4rkc0de:~/about#</p>
          <div className="flex items-center gap-4">
            <p className="hidden font-mono text-xs text-muted sm:inline">
              hover a figure to reveal it · drag the box
            </p>
            <button
              type="button"
              aria-pressed={panelOpen}
              aria-expanded={panelOpen}
              aria-label="Toggle fresco controls"
              onClick={togglePanel}
              className="border border-line px-3 py-1 font-mono text-xs text-foreground transition-colors hover:border-accent hover:text-accent"
            >
              {panelOpen ? "close" : "tune fresco"}
            </button>
          </div>
        </div>

        {panelOpen && (
          <div className="mt-4 grid gap-x-10 gap-y-[18px] pb-2 sm:grid-cols-2">
            <div className="flex items-center gap-[17px]">
              <button
                type="button"
                aria-pressed={asciiOn}
                aria-label="Toggle ASCII rendering of the fresco"
                onClick={() => setAsciiOn((v) => !v)}
                className={`relative h-[19px] w-[38px] shrink-0 border transition-colors ${
                  asciiOn ? "border-accent bg-accent" : "border-line bg-transparent"
                }`}
              >
                <span
                  className={`absolute top-[3px] block h-[13px] w-[13px] transition-all duration-200 ${
                    asciiOn ? "left-[22px] bg-black" : "left-[3px] bg-foreground"
                  }`}
                />
              </button>
              <span className="min-w-0 flex-1 truncate font-mono text-sm text-foreground opacity-70 transition-opacity hover:opacity-95">
                ascii · whole fresco
              </span>
            </div>
            <div className="flex items-center gap-[17px]">
              <span className="min-w-0 flex-1 truncate font-mono text-sm text-foreground opacity-70 transition-opacity hover:opacity-95">
                style
              </span>
              <select
                aria-label="ASCII style"
                value={style}
                onChange={(e) => setStyle(e.target.value as Style)}
                className="shrink-0 border border-line bg-panel px-2 py-1 font-mono text-xs text-foreground transition-colors hover:border-accent"
              >
                <option value="blue">blue blocks</option>
                <option value="color">image colours</option>
                <option value="mono">mono white</option>
              </select>
            </div>
            <Slider
              label="cell size"
              value={cell}
              min={5}
              max={20}
              step={1}
              suffix="px"
              onChange={setCell}
            />
            <Slider
              label="box tint"
              value={tint}
              min={0}
              max={80}
              step={4}
              suffix="%"
              onChange={setTint}
            />
            <CheckRow label="show outlines" checked={outlines} onChange={setOutlines} />
            <CheckRow label="characters only" checked={only} onChange={setOnly} />
            <button
              type="button"
              onClick={() => {
                introStartRef.current = performance.now();
              }}
              className="justify-self-start border border-line px-3 py-1 font-mono text-xs text-foreground transition-colors hover:border-accent hover:text-accent"
            >
              replay intro
            </button>
            <p className="self-center font-mono text-xs leading-relaxed text-muted">
              hover a figure to reveal the real fresco · the blue box always shows it.
            </p>
          </div>
        )}
      </div>

      <div
        ref={wrapRef}
        role="img"
        aria-label="Club fresco: a crowd of classical figures whose faces are club members, rendered as ASCII by default; hover a figure to reveal the real painting, or tune the fresco for cell size, style, outlines and characters only"
        className="relative mt-6 w-full overflow-hidden border-y border-line bg-black"
        style={{ aspectRatio: `${IMG_W} / ${IMG_H}` }}
        onPointerMove={onWrapPointerMove}
        onPointerLeave={() => {
          hoverRef.current = 0;
        }}
      >
        <img
          src={IMG}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
          draggable={false}
        />

        <canvas
          ref={fullRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 h-full w-full"
          style={{ opacity: ready ? 1 : 0 }}
        />

        <div
          ref={boxRef}
          aria-hidden="true"
          className="absolute left-0 top-0 z-30 cursor-grab touch-none active:cursor-grabbing"
          style={{
            left: `${DEFAULT_FX * 100}%`,
            top: `${DEFAULT_FY * 100}%`,
            width: BOX_W,
            height: BOX_H,
            backgroundImage: `url(${IMG})`,
            backgroundRepeat: "no-repeat",
            borderRadius: 6,
            border: "1px solid rgba(120,150,255,0.9)",
            boxShadow: "0 0 24px rgba(16,52,232,0.45)",
          }}
          onPointerDown={onBoxPointerDown}
          onPointerMove={onBoxPointerMove}
          onPointerUp={onBoxPointerUp}
          onPointerCancel={onBoxPointerUp}
        >
          <div
            className="absolute inset-0"
            style={{
              background: `rgba(16,42,232,${tint / 100})`,
              borderRadius: 5,
            }}
          />
          <div
            className="absolute inset-0"
            style={{ boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.22)" }}
          />
        </div>
      </div>
    </section>
  );
}
