"use client";

import { useEffect, useRef, useState } from "react";
import {
  generateSpecimen,
  seedFromTime,
  seedLabel,
  SPECIMEN_INTERVAL_MS,
  type Specimen,
} from "@/lib/insects";

const COLS = 100;
const ROWS = 46;
const CELL = 11;
const RAMP = " .:-=+*#%@";

function renderFrame(
  out: string[],
  zb: Float32Array,
  ch: string[],
  spec: Specimen,
  yaw: number,
  pitch: number,
  bob: number,
  flap: number,
) {
  zb.fill(-Infinity);
  ch.fill(" ");

  const yc = Math.cos(yaw);
  const ys = Math.sin(yaw);
  const pc = Math.cos(pitch);
  const ps = Math.sin(pitch);

  const plot = (
    x: number, y: number, z: number,
    nx: number, ny: number, nz: number,
    mat: number,
  ) => {
    const X = x * yc + z * ys;
    let Z = -x * ys + z * yc;
    const Y0 = y * pc - Z * ps;
    Z = y * ps + Z * pc;
    const k = 14 / (14 - Z);
    const c = Math.round(COLS / 2 + X * k * CELL);
    const r = Math.round(ROWS / 2 - (Y0 + bob - 0.5) * k * CELL * 0.6);
    if (c < 0 || c >= COLS || r < 0 || r >= ROWS) return;
    const i = r * COLS + c;
    if (Z <= zb[i]) return;
    zb[i] = Z;
    let Nz = -nx * ys + nz * yc;
    const Nx = nx * yc + nz * ys;
    const Ny = ny * pc - Nz * ps;
    Nz = ny * ps + Nz * pc;
    let l = -0.4 * Nx + 0.6 * Ny + 0.7 * Nz;
    l = mat >= 5 ? Math.abs(l) : Math.max(0, l);
    let d: number;
    if (mat === 3) d = 1;
    else if (mat === 1) d = 0.82 + 0.18 * (1 - l);
    else if (mat === 5) d = 0.16 + 0.2 * (1 - l);
    else if (mat === 6) d = 0.5;
    else if (mat === 4) d = 0.62;
    else if (mat === 2) d = 0.55 + 0.35 * (1 - l);
    else d = 0.24 + 0.42 * (1 - l);
    ch[i] = RAMP[Math.max(0, Math.min(9, Math.floor(d * 10)))];
  };

  const mesh = spec.mesh;
  for (let i = 0; i < mesh.length; i += 7) {
    plot(mesh[i], mesh[i + 1], mesh[i + 2], mesh[i + 3], mesh[i + 4], mesh[i + 5], mesh[i + 6]);
  }

  for (const w of spec.wings) {
    const th = flap + w.phase;
    const st = Math.sin(th);
    const ct = Math.cos(th);
    for (let a = 0; a <= 1.001; a += 0.025) {
      const ww = w.width * Math.sin(Math.PI * (a * 0.92 + 0.04));
      const d = a * w.length;
      for (let b = -1; b <= 1.001; b += 0.09) {
        plot(
          w.x0 - w.sweep * a + b * ww,
          w.y0 + st * d,
          w.side * ct * d,
          0, ct, -w.side * st,
          Math.abs(b) > 0.88 || Math.abs(b) < 0.05 ? 6 : 5,
        );
      }
    }
  }

  for (let r = 0; r < ROWS; r++) out[r] = ch.slice(r * COLS, (r + 1) * COLS).join("");
}

export default function SpecimenArt({ compact = false }: { compact?: boolean }) {
  const preRef = useRef<HTMLPreElement>(null);
  const nameRef = useRef<HTMLParagraphElement>(null);
  const seedRef = useRef<HTMLSpanElement>(null);
  const [spec, setSpec] = useState<Specimen>(() => generateSpecimen(seedFromTime()));
  const [nextChange, setNextChange] = useState(30);

  useEffect(() => {
    const update = () => {
      const next = generateSpecimen(seedFromTime());
      setSpec((cur) => (next.name === cur.name && next.era === cur.era ? cur : next));
      setNextChange(Math.ceil((SPECIMEN_INTERVAL_MS - (Date.now() % SPECIMEN_INTERVAL_MS)) / 60_000));
    };
    update();
    const id = setInterval(update, 60_000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (nameRef.current) nameRef.current.textContent = spec.name;
    if (seedRef.current) seedRef.current.textContent = seedLabel(seedFromTime());
  }, [spec]);

  useEffect(() => {
    const pre = preRef.current;
    if (!pre) return;

    const zb = new Float32Array(COLS * ROWS);
    const ch = new Array<string>(COLS * ROWS).fill(" ");
    const out = new Array<string>(ROWS).fill("");

    const yaw = Math.PI + 0.9;
    let pitch = 0.2;
    let targetPitch = 0.2;
    let rotY = 0;
    let time = 0;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let hovered = false;
    let raf = 0;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const onDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      pre.setPointerCapture(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      rotY += (e.clientX - lastX) * 0.01;
      targetPitch = Math.max(-1.2, Math.min(1.2, 0.2 + (e.clientY - lastY) * 0.01));
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onUp = (e: PointerEvent) => {
      dragging = false;
      if (pre.hasPointerCapture(e.pointerId)) pre.releasePointerCapture(e.pointerId);
    };
    const onEnter = () => { hovered = true; };
    const onLeave = () => { hovered = false; dragging = false; targetPitch = 0.2; };

    pre.addEventListener("pointerdown", onDown);
    pre.addEventListener("pointermove", onMove);
    pre.addEventListener("pointerup", onUp);
    pre.addEventListener("pointercancel", onUp);
    pre.addEventListener("pointerenter", onEnter);
    pre.addEventListener("pointerleave", onLeave);

    const frame = () => {
      raf = requestAnimationFrame(frame);
      time++;
      if (!hovered && !reduce) rotY += spec.yawSpeed;
      if (!dragging) pitch += (targetPitch - pitch) * 0.12;
      const bob = reduce ? 0 : 0.1 * Math.sin(time * 0.05);
      const flap = 1 + (reduce ? 0 : 0.3 * Math.sin(time * spec.flapSpeed));
      renderFrame(out, zb, ch, spec, yaw + rotY, pitch, bob, flap);
      pre.textContent = out.join("\n");
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      pre.removeEventListener("pointerdown", onDown);
      pre.removeEventListener("pointermove", onMove);
      pre.removeEventListener("pointerup", onUp);
      pre.removeEventListener("pointercancel", onUp);
      pre.removeEventListener("pointerenter", onEnter);
      pre.removeEventListener("pointerleave", onLeave);
    };
  }, [spec]);

  return (
    <section className="border-t border-line bg-stage">
      <div className="mx-auto w-full max-w-6xl px-6 py-8 sm:px-10 sm:py-10">
        <div className="flex items-center justify-between border-b border-line pb-4">
          <p className="font-mono text-sm text-accent">
            root@d4rkc0de:~/specimen#
          </p>
          <p className="font-mono text-xs text-muted">
            seed <span ref={seedRef}>—</span> · next specimen ~{nextChange}m
          </p>
        </div>

        <div
          className={`mt-6 grid gap-6 ${
            compact ? "grid-cols-1" : "lg:grid-cols-[1fr_240px]"
          }`}
        >
          <div className="flex min-h-[260px] items-center justify-center overflow-hidden border border-line bg-black sm:min-h-[320px]">
            <pre
              ref={preRef}
              aria-label={`ASCII rendering of ${spec.name}`}
              className="m-0 cursor-grab touch-none select-none whitespace-pre font-mono text-[6px] leading-none tracking-normal text-foreground opacity-90 active:cursor-grabbing sm:text-[7px]"
              style={{ textShadow: "0 0 6px rgba(31,201,93,0.25)" }}
            />
          </div>

          <div className="flex flex-col justify-between border border-line bg-panel p-5">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-widest text-muted">
                current specimen
              </p>
              <p
                ref={nameRef}
                className="mt-2 font-mono text-lg text-accent"
              >
                {spec.name}
              </p>
              <p className="mt-1 font-mono text-xs text-muted">{spec.era}</p>
              {spec.extinct && (
                <p className="mt-3 inline-block border border-line px-2 py-1 font-mono text-[10px] uppercase tracking-widest text-foreground">
                  extinct
                </p>
              )}
            </div>
            <p className="mt-6 font-mono text-[11px] leading-relaxed text-muted">
              seed rotates every 30 min.
              <br />
              drag to rotate · new specimen, new seed.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
