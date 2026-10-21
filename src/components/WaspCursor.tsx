"use client";

import { useEffect, useRef } from "react";
import { useCursor } from "@/components/CursorProvider";

const TRAIL_MAX = 22;

export default function WaspCursor() {
  const { enabled } = useCursor();
  const ref = useRef<HTMLDivElement>(null);
  const trailRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = ref.current;
    const canvas = trailRef.current;
    if (!el || !canvas) return;
    if (!enabled || window.matchMedia("(pointer: coarse)").matches) {
      el.style.display = "none";
      canvas.style.display = "none";
      return;
    }
    el.style.display = "";
    canvas.style.display = "";
    const ctx = canvas.getContext("2d");

    let dpr = 1;
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(window.innerWidth * dpr);
      canvas.height = Math.round(window.innerHeight * dpr);
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    let mX = window.innerWidth / 2;
    let mY = window.innerHeight / 2;
    let wX = mX;
    let wY = mY;
    let angle = 0;
    let raf = 0;
    const hist: { x: number; y: number }[] = [];

    const onMove = (e: MouseEvent) => {
      mX = e.clientX;
      mY = e.clientY;
    };
    document.addEventListener("mousemove", onMove);

    const animate = () => {
      raf = requestAnimationFrame(animate);
      const dx = mX - wX;
      const dy = mY - wY;
      wX += dx * 0.38;
      wY += dy * 0.38;

      if (Math.abs(dx) > 1 || Math.abs(dy) > 1) {
        const target = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
        let delta = target - angle;
        if (delta > 180) delta -= 360;
        if (delta < -180) delta += 360;
        angle += delta * 0.2;
      }

      el.style.transform = `translate(${wX - 19}px, ${wY - 19}px) rotate(${angle}deg)`;

      const last = hist[hist.length - 1];
      if (!last || Math.hypot(mX - last.x, mY - last.y) > 0.5) {
        hist.push({ x: mX, y: mY });
      } else if (hist.length) {
        hist.shift();
      }
      while (hist.length > TRAIL_MAX) hist.shift();

      if (ctx) {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        if (hist.length > 1) {
          ctx.lineCap = "round";
          for (let i = 1; i < hist.length; i++) {
            const t = i / hist.length;
            ctx.strokeStyle = `rgba(31,201,93,${(t * t * 0.9).toFixed(3)})`;
            ctx.lineWidth = 1 + t * 3.6;
            ctx.beginPath();
            ctx.moveTo(hist[i - 1].x, hist[i - 1].y);
            ctx.lineTo(hist[i].x, hist[i].y);
            ctx.stroke();
          }
        }
      }
    };
    raf = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      document.removeEventListener("mousemove", onMove);
      if (ctx) ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    };
  }, [enabled]);

  return (
    <>
      <canvas
        ref={trailRef}
        aria-hidden="true"
        className="wasp-trail"
        style={{ display: "none" }}
      />
      <div
        ref={ref}
        aria-hidden="true"
        className="wasp-follower"
        style={{ display: "none" }}
      >
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12,2 L12,4 C9.5,4 8,5.5 8,7.5 C8,9.5 10,11 11,11.5 L11,14 C10.5,15.5 9.5,18 12,22 C14.5,18 13.5,15.5 13,14 L13,11.5 C14,11 16,9.5 16,7.5 C16,5.5 14.5,4 12,4 Z M6,6 L8,8 C6,10 4,9 4,7 C4,5 5,5.5 6,6 Z M18,6 L16,8 C18,10 20,9 20,7 C20,5 19,5.5 18,6 Z" />
          <path d="M11,3 L9,1 M13,3 L15,1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </div>
    </>
  );
}
