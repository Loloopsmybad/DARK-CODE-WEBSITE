"use client";

import { useEffect, useRef } from "react";

const CELL = 14;
const FONT = `${CELL}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
const RAMP = " .:-=+*#%@";
const FPS_INTERVAL = 66;
const ACCENT = "31,201,93";

type Box = { x: number; y: number; w: number; h: number; seed: number };

const BOXES: Box[] = [
  { x: 0.05, y: 0.2, w: 0.15, h: 0.1, seed: 11 },
  { x: 0.58, y: 0.46, w: 0.22, h: 0.13, seed: 29 },
  { x: 0.86, y: 0.8, w: 0.1, h: 0.07, seed: 47 },
];

function hash(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

function mod(value: number, divisor: number): number {
  return ((value % divisor) + divisor) % divisor;
}

function buildLayer(
  width: number,
  height: number,
  density: number,
  minAlpha: number,
  alphaRange: number,
  seed: number,
): HTMLCanvasElement {
  const layer = document.createElement("canvas");
  layer.width = width;
  layer.height = height;
  const context = layer.getContext("2d");
  if (!context) return layer;
  context.font = FONT;
  context.textBaseline = "top";

  const rows = Math.ceil(height / CELL);
  const columns = Math.ceil(width / CELL);
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      const gate = hash(column + seed, row * 1.7 + seed);
      if (gate < density) continue;
      const glyph = RAMP[Math.floor(hash(column * 2.3 + seed, row + seed) * RAMP.length)];
      const alpha = minAlpha + hash(column + row * 3.1, seed) * alphaRange;
      context.fillStyle = `rgba(235,235,235,${alpha.toFixed(3)})`;
      context.fillText(glyph, column * CELL, row * CELL);
    }
  }
  return layer;
}

export default function AsciiBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let layerA: HTMLCanvasElement | null = null;
    let layerB: HTMLCanvasElement | null = null;
    let layerHeight = 0;
    let width = 0;
    let height = 0;
    let lastWidth = 0;
    let lastHeight = 0;
    let lastFrame = 0;
    let raf = 0;

    const build = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      lastWidth = width;
      lastHeight = height;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      layerHeight = height * 2;
      layerA = buildLayer(width, layerHeight, 0.4, 0.02, 0.04, 3.7);
      layerB = buildLayer(width, layerHeight, 0.74, 0.038, 0.05, 9.1);
    };

    const drawLayer = (layer: HTMLCanvasElement, offset: number) => {
      context.drawImage(layer, 0, -offset);
      context.drawImage(layer, 0, -offset + layerHeight);
    };

    const draw = (now: number) => {
      if (width !== lastWidth || height !== lastHeight) build();
      if (!layerA || !layerB) return;

      const reduced = reduceQuery.matches;
      const seconds = reduced ? 0 : now / 1000;
      const scrollY = window.scrollY;
      context.clearRect(0, 0, width, height);

      drawLayer(layerA, mod(scrollY * 0.05 + seconds * 4, layerHeight));
      drawLayer(layerB, mod(scrollY * 0.02 + seconds * 9, layerHeight));

      context.font = FONT;
      context.textBaseline = "top";
      const flickerStep = reduced ? 0 : Math.floor(seconds * 2);
      for (const box of BOXES) {
        const boxWidth = box.w * width;
        const boxHeight = box.h * height;
        const boxX = box.x * width;
        const boxY = mod(box.y * height - scrollY * 0.06 + seconds * 2, height + boxHeight) - boxHeight;

        context.fillStyle = `rgba(${ACCENT},0.05)`;
        context.fillRect(boxX, boxY, boxWidth, boxHeight);
        context.strokeStyle = `rgba(${ACCENT},0.22)`;
        context.lineWidth = 1;
        context.strokeRect(boxX + 0.5, boxY + 0.5, boxWidth - 1, boxHeight - 1);

        const boxColumns = Math.floor(boxWidth / CELL);
        const boxRows = Math.floor(boxHeight / CELL);
        for (let row = 0; row < boxRows; row++) {
          for (let column = 0; column < boxColumns; column++) {
            const gate = hash(column + box.seed, row * 1.3 + box.seed + flickerStep);
            if (gate < 0.4) continue;
            const glyph = RAMP[Math.floor(gate * RAMP.length)];
            context.fillStyle = `rgba(${ACCENT},${(0.3 + gate * 0.45).toFixed(3)})`;
            context.fillText(glyph, boxX + column * CELL, boxY + row * CELL);
          }
        }
      }
    };

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (now - lastFrame < FPS_INTERVAL) return;
      lastFrame = now;
      draw(now);
    };

    const onScroll = () => {
      if (reduceQuery.matches) draw(0);
    };

    build();
    draw(performance.now());
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", build);
    if (!reduceQuery.matches) raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", build);
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10">
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
