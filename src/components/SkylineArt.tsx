"use client";

import { useEffect, useRef } from "react";
import {
  drawBrailleDots,
  getSkylineMasks,
  SKYLINE_ASPECT,
  SKYLINE_COLUMNS,
  SKYLINE_ROWS,
} from "@/lib/skylineArt";

const SPRING_STRENGTH = 0.02;
const VELOCITY_DAMPING = 0.86;
const REPULSION_RADIUS_PIXELS = 110;
const REPULSION_STRENGTH = 2.2;
const COLOR_STEPS = 8;

function buildPalette(): string[] {
  const rest = [10, 10, 10];
  const hot = [255, 51, 51];
  return Array.from({ length: COLOR_STEPS + 1 }, (_, step) => {
    const t = step / COLOR_STEPS;
    const channel = (index: number) => Math.round(rest[index] + (hot[index] - rest[index]) * t);
    return `rgb(${channel(0)}, ${channel(1)}, ${channel(2)})`;
  });
}

const PALETTE = buildPalette();

type Particle = {
  mask: number;
  homeX: number;
  homeY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
};

export default function SkylineArt() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const masks = getSkylineMasks();
    let particles: Particle[] = [];
    let cellWidth = 0;
    let cellHeight = 0;
    let cssWidth = 0;
    let cssHeight = 0;
    let pointer: { x: number; y: number } | null = null;
    let visible = true;
    let raf = 0;
    let lastTime = performance.now();

    const layout = () => {
      const width = wrap.clientWidth;
      if (!width) return;
      const height = width / SKYLINE_ASPECT;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cssWidth = width;
      cssHeight = height;
      cellWidth = width / SKYLINE_COLUMNS;
      cellHeight = height / SKYLINE_ROWS;

      particles = [];
      for (let row = 0; row < SKYLINE_ROWS; row++) {
        for (let column = 0; column < SKYLINE_COLUMNS; column++) {
          const mask = masks[row * SKYLINE_COLUMNS + column];
          if (!mask) continue;
          const homeX = column * cellWidth;
          const homeY = row * cellHeight;
          particles.push({ mask, homeX, homeY, x: homeX, y: homeY, vx: 0, vy: 0 });
        }
      }
      render(true);
    };

    const render = (staticFrame: boolean) => {
      ctx.clearRect(0, 0, cssWidth, cssHeight);
      const radius =
        REPULSION_RADIUS_PIXELS *
        (cssWidth ? Math.max(0.6, Math.min(1.6, cssWidth / 800)) : 1);
      const now = performance.now();
      const stepScale = Math.max(0.25, Math.min(2, (now - lastTime) / 16.667));
      lastTime = now;
      const damping = VELOCITY_DAMPING ** stepScale;
      const pointerColumn = pointer ? pointer.x : Number.NEGATIVE_INFINITY;
      const pointerRow = pointer ? pointer.y : Number.NEGATIVE_INFINITY;

      for (let index = 0; index < particles.length; index++) {
        const particle = particles[index];

        if (!staticFrame) {
          particle.vx += (particle.homeX - particle.x) * SPRING_STRENGTH * stepScale;
          particle.vy += (particle.homeY - particle.y) * SPRING_STRENGTH * stepScale;

          if (pointer) {
            const dx = particle.x - pointerColumn;
            const dy = particle.y - pointerRow;
            const distance = Math.hypot(dx, dy);
            if (distance > 0 && distance < radius) {
              const push = (1 - distance / radius) * REPULSION_STRENGTH * stepScale;
              particle.vx += (dx / distance) * push;
              particle.vy += (dy / distance) * push;
            }
          }

          particle.vx *= damping;
          particle.vy *= damping;
          particle.x += particle.vx * stepScale;
          particle.y += particle.vy * stepScale;
        }

        const speed = Math.hypot(particle.vx, particle.vy);
        const heat = Math.min(1, speed / 4);
        ctx.fillStyle = PALETTE[Math.round(heat * COLOR_STEPS)];
        drawBrailleDots(ctx, cellWidth, cellHeight, particle.mask, particle.x, particle.y);
      }
    };

    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!visible) return;
      if (reduceQuery.matches) {
        render(true);
        cancelAnimationFrame(raf);
        raf = 0;
        return;
      }
      render(false);
    };

    const onPointerMove = (event: PointerEvent) => {
      const bounds = canvas.getBoundingClientRect();
      pointer = { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
    };
    const onPointerLeave = () => {
      pointer = null;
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

    if (!reduceQuery.matches) {
      canvas.addEventListener("pointermove", onPointerMove);
      canvas.addEventListener("pointerleave", onPointerLeave);
      raf = requestAnimationFrame(tick);
    }

    return () => {
      if (raf) cancelAnimationFrame(raf);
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
      className="w-full"
      style={{ aspectRatio: `${SKYLINE_ASPECT}` }}
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
