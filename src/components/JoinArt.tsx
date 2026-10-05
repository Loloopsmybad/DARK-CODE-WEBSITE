"use client";

import { useEffect, useRef } from "react";

const RAMP = " .:-=+*#%@";
const SCENES = [
  ["JOIN", "US"],
  ["d4rk", "c0de"],
  ["// stay", "curious"],
];
const CYCLE_SECONDS = 5;
const HOLD_SHARE = 0.28;
const FLIGHT_SHARE = 0.44;
const SCATTER_COLUMNS = 12;
const SCATTER_ROWS = 6;
const LIFT_ROWS = 4;
const HOVER_RADIANS = 0.7;
const HOVER_AMPLITUDE = 0.22;
const POINTER_RADIUS_CELLS = 8;
const REST_COLOR = "rgb(163,163,163)";
const FLIGHT_COLOR = "rgb(31,201,93)";
const HEAT_COLOR = "rgb(250,250,250)";
const CELL_ASPECT = 2;
const FONT_FAMILY = 'ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace';

type Metrics = {
  width: number;
  height: number;
  columns: number;
  rows: number;
  cellWidth: number;
  cellHeight: number;
};

type Scene = {
  cells: Int32Array;
  characters: string[];
};

type Flight = {
  particleCount: number;
  scenes: Scene[];
  scatterColumns: Float32Array;
  scatterRows: Float32Array;
  delays: Float32Array;
  swapThresholds: Float32Array;
  hoverPhases: Float32Array;
};

function smooth(progress: number): number {
  return progress * progress * (3 - 2 * progress);
}

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

function sampleScene(lines: string[], metrics: Metrics): Float32Array {
  const { columns, rows } = metrics;
  const grid = new Float32Array(columns * rows);
  const offscreen = document.createElement("canvas");
  offscreen.width = columns;
  offscreen.height = rows;
  const context = offscreen.getContext("2d", { willReadFrequently: true });
  if (!context) return grid;

  context.scale(1, 1 / CELL_ASPECT);
  context.fillStyle = "#000";
  context.fillRect(0, 0, columns, rows * CELL_ASPECT);
  context.fillStyle = "#fff";
  context.textAlign = "center";
  context.textBaseline = "middle";

  const reference = 100;
  context.font = `900 ${reference}px ${FONT_FAMILY}`;
  const widest = Math.max(...lines.map((line) => context.measureText(line).width));
  const byWidth = (columns * 0.86 * reference) / widest;
  const byHeight = (rows * CELL_ASPECT * 0.62) / (lines.length * 0.9);
  const fontSize = Math.min(byWidth, byHeight);

  context.font = `900 ${fontSize}px ${FONT_FAMILY}`;
  lines.forEach((line, lineIndex) => {
    const offset = lineIndex - (lines.length - 1) / 2;
    context.fillText(
      line,
      columns / 2,
      (rows * CELL_ASPECT) / 2 + offset * fontSize * 1.05,
    );
  });

  const { data } = context.getImageData(0, 0, columns, rows);
  for (let i = 0; i < columns * rows; i++) grid[i] = data[i * 4] / 255;
  return grid;
}

function toScene(grid: Float32Array): Scene {
  const lit: number[] = [];
  for (let i = 0; i < grid.length; i++) {
    if (grid[i] > 0.28) lit.push(i);
  }
  return {
    cells: Int32Array.from(lit),
    characters: lit.map((cell) => {
      const level = Math.min(RAMP.length - 1, Math.floor(grid[cell] * RAMP.length));
      return RAMP[level];
    }),
  };
}

function randomBetween(count: number, minimum: number, maximum: number): Float32Array {
  const out = new Float32Array(count);
  for (let i = 0; i < count; i++) out[i] = minimum + Math.random() * (maximum - minimum);
  return out;
}

function buildFlight(metrics: Metrics): Flight {
  const sampled = SCENES.map((lines) => toScene(sampleScene(lines, metrics))).filter(
    (scene) => scene.cells.length > 0,
  );
  const scenes = sampled.length
    ? sampled
    : [{ cells: Int32Array.from([Math.floor(metrics.columns * metrics.rows / 2)]), characters: ["█"] }];
  const particleCount = Math.max(...scenes.map((scene) => scene.cells.length), 1);
  return {
    particleCount,
    scenes,
    scatterColumns: randomBetween(particleCount, -SCATTER_COLUMNS, SCATTER_COLUMNS),
    scatterRows: randomBetween(particleCount, -SCATTER_ROWS, SCATTER_ROWS),
    delays: randomBetween(particleCount, 0, 1 - FLIGHT_SHARE),
    swapThresholds: randomBetween(particleCount, 0.35, 0.65),
    hoverPhases: randomBetween(particleCount, -Math.PI, Math.PI),
  };
}

export default function JoinArt() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let metrics: Metrics | null = null;
    let flight: Flight | null = null;
    let pointer: { x: number; y: number } | null = null;
    let visible = true;
    let raf = 0;
    const start = performance.now();

    const layout = () => {
      const width = wrap.clientWidth;
      const height = wrap.clientHeight;
      if (!width || !height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      const columns = Math.max(24, Math.round(width / 9));
      const cellWidth = width / columns;
      const cellHeight = cellWidth * CELL_ASPECT;
      const rows = Math.max(8, Math.floor(height / cellHeight));
      metrics = {
        width,
        height,
        columns,
        rows,
        cellWidth,
        cellHeight: height / rows,
      };
      flight = buildFlight(metrics);
    };

    const onPointerMove = (event: PointerEvent) => {
      const bounds = canvas.getBoundingClientRect();
      pointer = { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
    };
    const onPointerLeave = () => {
      pointer = null;
    };

    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      if (!visible || !metrics || !flight) return;
      const reduced = reduceQuery.matches;
      const rawSeconds = (now - start) / 1000;
      const seconds = rawSeconds > 0 ? rawSeconds : 0;
      const { width, height, columns, cellWidth, cellHeight } = metrics;
      const sceneCount = flight.scenes.length;

      const segment = seconds / CYCLE_SECONDS;
      const absoluteSegment = Math.floor(segment);
      const fromIndex = ((absoluteSegment % sceneCount) + sceneCount) % sceneCount;
      const toIndex = (fromIndex + 1) % sceneCount;
      const local = segment - absoluteSegment;
      const rawFlight = reduced
        ? local >= 0.5
          ? 1
          : 0
        : smooth(clamp01((local - HOLD_SHARE) / FLIGHT_SHARE));
      const arcBase = Math.sin(Math.PI * rawFlight);

      context.clearRect(0, 0, width, height);
      context.font = `${cellHeight * 0.72}px ${FONT_FAMILY}`;
      context.textAlign = "center";
      context.textBaseline = "middle";

      const fromScene = flight.scenes[fromIndex];
      const toScene = flight.scenes[toIndex];
      const pointerColumn = pointer ? pointer.x / cellWidth : -999;
      const pointerRow = pointer ? pointer.y / cellHeight : -999;
      let activeColor = "";

      for (let index = 0; index < flight.particleCount; index++) {
        const delay = flight.delays[index];
        const flightProgress = reduced
          ? rawFlight
          : smooth(clamp01((rawFlight - delay) / FLIGHT_SHARE));
        const arc = Math.sin(Math.PI * flightProgress);
        const fromCell = fromScene.cells[index % fromScene.cells.length];
        const toCell = toScene.cells[index % toScene.cells.length];
        const fromColumn = fromCell % columns;
        const toColumn = toCell % columns;
        const fromRow = Math.floor(fromCell / columns);
        const toRow = Math.floor(toCell / columns);
        const hoverRows = reduced
          ? 0
          : Math.sin(seconds * HOVER_RADIANS + flight.hoverPhases[index]) * HOVER_AMPLITUDE;

        const column =
          fromColumn +
          (toColumn - fromColumn) * flightProgress +
          flight.scatterColumns[index] * arc;
        const row =
          fromRow +
          (toRow - fromRow) * flightProgress +
          flight.scatterRows[index] * arc -
          LIFT_ROWS * arc +
          hoverRows;

        const showTarget = flightProgress >= flight.swapThresholds[index];
        const character = showTarget
          ? toScene.characters[index % toScene.characters.length]
          : fromScene.characters[index % fromScene.characters.length];

        const pointerDistance = Math.hypot(column - pointerColumn, row - pointerRow);
        let color: string;
        if (pointerDistance < POINTER_RADIUS_CELLS) {
          color = HEAT_COLOR;
        } else if (arcBase > 0.12 || arc > 0.35) {
          color = FLIGHT_COLOR;
        } else {
          color = REST_COLOR;
        }
        if (color !== activeColor) {
          context.fillStyle = color;
          activeColor = color;
        }
        context.fillText(character, column * cellWidth + cellWidth / 2, row * cellHeight + cellHeight / 2);
      }
    };

    layout();
    const resizeObserver = new ResizeObserver(layout);
    resizeObserver.observe(wrap);
    const intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
      },
      { threshold: 0.02 },
    );
    intersectionObserver.observe(wrap);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerleave", onPointerLeave);
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerleave", onPointerLeave);
    };
  }, []);

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className="relative h-full w-full overflow-hidden border border-line bg-black"
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
