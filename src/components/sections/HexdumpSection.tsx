"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const BYTES_PER_ROW = 16;
const ROW_COUNT = 24;
const TOTAL_BYTES = BYTES_PER_ROW * ROW_COUNT;
const SUPERSAMPLE = 3;
const EASTER_EGG_SEQUENCE = "d4c0de";
const GLYPH_RAMP = [" ", ".", ":", "+", "*", "#", "%", "█"] as const;
const ENTROPY_BAR_GLYPHS = ["▁", "▂", "▃", "▅", "▇"] as const;
const ENTROPY_BUCKET_COUNT = ENTROPY_BAR_GLYPHS.length;

function rasteriseWordmarkToBytes(): Uint8Array {
  const rasterWidth = BYTES_PER_ROW * SUPERSAMPLE;
  const rasterHeight = ROW_COUNT * SUPERSAMPLE;

  const offscreen = document.createElement("canvas");
  offscreen.width = rasterWidth;
  offscreen.height = rasterHeight;
  const context = offscreen.getContext("2d");
  if (!context) return new Uint8Array(TOTAL_BYTES);

  context.fillStyle = "#000";
  context.fillRect(0, 0, rasterWidth, rasterHeight);
  context.fillStyle = "#fff";
  context.textAlign = "center";
  context.textBaseline = "middle";

  const fontSize = rasterWidth * 0.28;
  context.font = `900 ${fontSize}px "Arial Black", "Helvetica Neue", Arial, sans-serif`;
  context.fillText("d4rk", rasterWidth / 2, rasterHeight * 0.38);
  context.fillText("c0de", rasterWidth / 2, rasterHeight * 0.62);

  const imageData = context.getImageData(0, 0, rasterWidth, rasterHeight);
  const bytes = new Uint8Array(TOTAL_BYTES);
  const samplesPerCell = SUPERSAMPLE * SUPERSAMPLE;

  for (let row = 0; row < ROW_COUNT; row++) {
    for (let column = 0; column < BYTES_PER_ROW; column++) {
      let luminanceSum = 0;
      for (let sampleY = 0; sampleY < SUPERSAMPLE; sampleY++) {
        for (let sampleX = 0; sampleX < SUPERSAMPLE; sampleX++) {
          const pixelX = column * SUPERSAMPLE + sampleX;
          const pixelY = row * SUPERSAMPLE + sampleY;
          luminanceSum += imageData.data[(pixelY * rasterWidth + pixelX) * 4];
        }
      }
      bytes[row * BYTES_PER_ROW + column] = Math.round(luminanceSum / samplesPerCell);
    }
  }

  return bytes;
}

function byteToHex(value: number): string {
  return value.toString(16).padStart(2, "0");
}

function byteToGlyph(value: number): string {
  const glyphIndex = Math.min(GLYPH_RAMP.length - 1, Math.floor((value / 256) * GLYPH_RAMP.length));
  return GLYPH_RAMP[glyphIndex];
}

function byteToBinary(value: number): string {
  return value.toString(2).padStart(8, "0");
}

function byteToPrintableAscii(value: number): string {
  return value >= 32 && value <= 126 ? String.fromCharCode(value) : ".";
}

function formatOffset(byteIndex: number, displayOffset: number): string {
  return ((byteIndex + displayOffset) & 0xffffffff).toString(16).padStart(8, "0");
}

function computeEntropyBar(bytes: Uint8Array, patchedBytes: Map<number, number>): string {
  const bucketCounts = new Array(ENTROPY_BUCKET_COUNT).fill(0);
  const bucketSize = 256 / ENTROPY_BUCKET_COUNT;

  for (let byteIndex = 0; byteIndex < bytes.length; byteIndex++) {
    const value = patchedBytes.has(byteIndex) ? patchedBytes.get(byteIndex)! : bytes[byteIndex];
    const bucketIndex = Math.min(ENTROPY_BUCKET_COUNT - 1, Math.floor(value / bucketSize));
    bucketCounts[bucketIndex]++;
  }

  const maxCount = Math.max(...bucketCounts);
  if (maxCount === 0) return ENTROPY_BAR_GLYPHS.map(() => ENTROPY_BAR_GLYPHS[0]).join("");

  return bucketCounts
    .map((count) => {
      const scaledIndex = Math.round((count / maxCount) * (ENTROPY_BAR_GLYPHS.length - 1));
      return ENTROPY_BAR_GLYPHS[scaledIndex];
    })
    .join("");
}

function isWordmarkByte(value: number): boolean {
  return value > 30;
}

function Switch({ on, onToggle, label }: { on: boolean; onToggle: () => void; label: string }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={label}
      onClick={onToggle}
      className={`relative h-[19px] w-[38px] shrink-0 border transition-colors ${
        on ? "border-accent bg-accent" : "border-line bg-transparent"
      }`}
    >
      <span
        className={`absolute top-[3px] block h-[13px] w-[13px] transition-all duration-200 ${
          on ? "left-[22px] bg-black" : "left-[3px] bg-foreground"
        }`}
      />
    </button>
  );
}

export default function HexdumpSection() {
  const [originalBytes, setOriginalBytes] = useState<Uint8Array | null>(null);
  const [patchedBytes, setPatchedBytes] = useState<Map<number, number>>(() => new Map());
  const [cursorIndex, setCursorIndex] = useState<number | null>(null);
  const [editingHexInput, setEditingHexInput] = useState("");
  const [hoveredByteIndex, setHoveredByteIndex] = useState<number | null>(null);
  const [easterEggTriggered, setEasterEggTriggered] = useState(false);
  const [asciiOn, setAsciiOn] = useState(true);
  const [showHelp, setShowHelp] = useState(false);
  const [displayOffset, setDisplayOffset] = useState(0);
  const keystrokeBufferRef = useRef("");
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setOriginalBytes(rasteriseWordmarkToBytes());
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const start = performance.now();
    const intervalId = window.setInterval(() => {
      const value = Math.floor(((performance.now() - start) / 1000) * 0.5) % 0x100000;
      setDisplayOffset((previous) => (previous === value ? previous : value));
    }, 250);
    return () => window.clearInterval(intervalId);
  }, []);

  const getEffectiveByteValue = useCallback(
    (byteIndex: number): number => {
      if (!originalBytes) return 0;
      return patchedBytes.has(byteIndex) ? patchedBytes.get(byteIndex)! : originalBytes[byteIndex];
    },
    [originalBytes, patchedBytes],
  );

  const commitHexEdit = useCallback((byteIndex: number, hexString: string) => {
    const parsedValue = parseInt(hexString, 16);
    if (isNaN(parsedValue) || parsedValue < 0 || parsedValue > 255) return;
    setPatchedBytes((previous) => {
      const updated = new Map(previous);
      updated.set(byteIndex, parsedValue);
      return updated;
    });
  }, []);

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent) => {
      if (!originalBytes) return;

      const key = event.key.toLowerCase();

      keystrokeBufferRef.current += key;
      if (keystrokeBufferRef.current.length > EASTER_EGG_SEQUENCE.length) {
        keystrokeBufferRef.current = keystrokeBufferRef.current.slice(-EASTER_EGG_SEQUENCE.length);
      }
      if (keystrokeBufferRef.current === EASTER_EGG_SEQUENCE && !easterEggTriggered) {
        setEasterEggTriggered(true);
      }

      if (key === "escape") {
        setCursorIndex(null);
        setEditingHexInput("");
        return;
      }

      if (key === "r" && cursorIndex === null) {
        setPatchedBytes(new Map());
        return;
      }

      if (cursorIndex !== null) {
        if (key === "arrowleft") {
          event.preventDefault();
          setCursorIndex(Math.max(0, cursorIndex - 1));
          setEditingHexInput("");
          return;
        }
        if (key === "arrowright") {
          event.preventDefault();
          setCursorIndex(Math.min(TOTAL_BYTES - 1, cursorIndex + 1));
          setEditingHexInput("");
          return;
        }
        if (key === "arrowup") {
          event.preventDefault();
          setCursorIndex(Math.max(0, cursorIndex - BYTES_PER_ROW));
          setEditingHexInput("");
          return;
        }
        if (key === "arrowdown") {
          event.preventDefault();
          setCursorIndex(Math.min(TOTAL_BYTES - 1, cursorIndex + BYTES_PER_ROW));
          setEditingHexInput("");
          return;
        }

        if (/^[0-9a-f]$/.test(key)) {
          event.preventDefault();
          const updatedInput = editingHexInput + key;
          if (updatedInput.length >= 2) {
            commitHexEdit(cursorIndex, updatedInput);
            setEditingHexInput("");
            setCursorIndex(Math.min(TOTAL_BYTES - 1, cursorIndex + 1));
          } else {
            setEditingHexInput(updatedInput);
          }
        }
      }
    },
    [originalBytes, cursorIndex, editingHexInput, easterEggTriggered, commitHexEdit],
  );

  const activeByteIndex = hoveredByteIndex ?? cursorIndex;
  const rowCount = Math.ceil(TOTAL_BYTES / BYTES_PER_ROW);
  const entropyBar = originalBytes ? computeEntropyBar(originalBytes, patchedBytes) : "";
  const activeByteValue = activeByteIndex !== null ? getEffectiveByteValue(activeByteIndex) : null;

  const rows: React.ReactNode[] = [];
  if (originalBytes) {
    for (let rowIndex = 0; rowIndex < rowCount; rowIndex++) {
      const rowStartByteIndex = rowIndex * BYTES_PER_ROW;
      const offsetLabel = formatOffset(rowStartByteIndex, displayOffset);

      const hexSpans: React.ReactNode[] = [];
      const gutterSpans: React.ReactNode[] = [];

      for (let columnIndex = 0; columnIndex < BYTES_PER_ROW; columnIndex++) {
        const byteIndex = rowStartByteIndex + columnIndex;
        if (byteIndex >= TOTAL_BYTES) break;

        const byteValue = getEffectiveByteValue(byteIndex);
        const isPatched = patchedBytes.has(byteIndex);
        const isHighlighted = byteIndex === activeByteIndex;
        const isCursor = byteIndex === cursorIndex;
        const isEasterEggGlyph = easterEggTriggered && isWordmarkByte(originalBytes[byteIndex]);

        let hexColorClass = "text-foreground";
        if (isPatched) hexColorClass = "text-accent";
        if (isHighlighted) hexColorClass = "text-white";

        const hexDisplay =
          isCursor && editingHexInput.length === 1 ? editingHexInput + "_" : byteToHex(byteValue);

        hexSpans.push(
          <span
            key={byteIndex}
            className={`${hexColorClass} cursor-pointer ${isCursor ? "animate-hexdump-blink" : ""}`}
            onPointerEnter={() => setHoveredByteIndex(byteIndex)}
            onPointerLeave={() => setHoveredByteIndex(null)}
            onClick={() => {
              setCursorIndex(byteIndex);
              setEditingHexInput("");
              containerRef.current?.focus();
            }}
          >
            {isPatched && !isHighlighted ? "*" : " "}
            {hexDisplay}
          </span>,
        );

        if (columnIndex === 7) {
          hexSpans.push(
            <span key="gap" className="text-line">
              {" "}
            </span>,
          );
        }

        if (!asciiOn) continue;

        let gutterColorClass = "text-muted";
        if (isPatched) gutterColorClass = "text-accent";
        if (isHighlighted) gutterColorClass = "text-white";
        if (isEasterEggGlyph) gutterColorClass = "text-accent";

        gutterSpans.push(
          <span
            key={byteIndex}
            className={`${gutterColorClass} cursor-pointer`}
            onPointerEnter={() => setHoveredByteIndex(byteIndex)}
            onPointerLeave={() => setHoveredByteIndex(null)}
            onClick={() => {
              setCursorIndex(byteIndex);
              setEditingHexInput("");
              containerRef.current?.focus();
            }}
          >
            {byteToGlyph(byteValue)}
          </span>,
        );
      }

      rows.push(
        <div key={rowIndex} className="flex">
          <span className="select-none text-muted">{offsetLabel}</span>
          <span className="select-none text-line">{"  "}</span>
          <span className="inline-flex">{hexSpans}</span>
          {asciiOn && (
            <>
              <span className="select-none text-line">{"  "}</span>
              <span className="select-none text-muted">|</span>
              <span className="inline-flex">{gutterSpans}</span>
              <span className="select-none text-muted">|</span>
            </>
          )}
        </div>,
      );
    }
  }

  const previewRows: string[] = [];
  if (originalBytes) {
    for (let rowIndex = 0; rowIndex < rowCount; rowIndex++) {
      const rowStart = rowIndex * BYTES_PER_ROW;
      let line = "";
      for (let columnIndex = 0; columnIndex < BYTES_PER_ROW; columnIndex++) {
        line += byteToGlyph(getEffectiveByteValue(rowStart + columnIndex));
      }
      previewRows.push(line);
    }
  }

  return (
    <section id="hexdump" className="border-t border-line">
      <div className="mx-auto w-full max-w-6xl px-6 py-16 sm:px-10 sm:py-20">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
          <p className="font-mono text-sm text-accent">root@d4rkc0de:~/lab/hexdump#</p>
          <div className="flex items-center gap-4">
            <span className="hidden font-mono text-xs text-muted sm:inline">
              384 bytes · live
            </span>
            <button
              type="button"
              aria-pressed={showHelp}
              aria-expanded={showHelp}
              onClick={() => setShowHelp((v) => !v)}
              className="border border-line px-3 py-1 font-mono text-xs text-foreground transition-colors hover:border-accent hover:text-accent"
            >
              {showHelp ? "hide keys" : "keys"}
            </button>
            <Switch on={asciiOn} onToggle={() => setAsciiOn((v) => !v)} label="Toggle ASCII glyph gutter" />
            <span className="font-mono text-sm text-foreground opacity-70">ascii</span>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-baseline gap-x-4 gap-y-2">
          <span className="font-mono text-xs tracking-widest text-muted">
            [ 07 ]
          </span>
          <h2 className="font-mono text-3xl leading-tight text-foreground sm:text-4xl">
            the wordmark, dumped.
          </h2>
          <span className="hidden font-mono text-xs tracking-widest text-muted md:inline">
            {"// INTERACTIVE BYTE PATCHER"}
          </span>
        </div>
        <p className="mt-4 max-w-2xl font-mono text-sm leading-relaxed text-muted">
          hex dump of the club wordmark. hover any byte to inspect it, click to
          patch — the preview redraws from your patched bytes. press r to repair
          the dump.
        </p>
        {showHelp && (
          <p className="mt-4 border border-line px-3 py-2 font-mono text-xs text-muted">
            esc exit · ←→↑↓ move · hex edit · r repair · (psst — try typing
            d4c0de)
          </p>
        )}

        <div
          ref={containerRef}
          tabIndex={0}
          onKeyDown={handleKeyDown}
          className="mt-8 flex min-h-40 flex-col border border-line bg-black font-mono text-xs leading-relaxed outline-none md:text-sm"
        >
          {!originalBytes ? (
            <div className="flex h-48 items-center justify-center font-mono text-xs text-muted">
              Loading...
            </div>
          ) : (
            <>
              <div className="flex min-h-0 flex-col md:flex-row">
                <div className="max-h-[60vh] min-h-0 flex-1 overflow-auto px-3 py-3 md:px-6 md:py-4">
                  <pre className="whitespace-pre">{rows}</pre>
                </div>
                {asciiOn && (
                  <aside className="flex shrink-0 flex-col border-t border-line md:w-64 md:border-l md:border-t-0">
                    <p className="border-b border-line px-3 py-2 text-[10px] uppercase tracking-widest text-muted">
                      Wordmark preview
                    </p>
                    <pre className="overflow-x-auto px-3 py-3 text-[10px] leading-none text-foreground md:text-xs">
                      {previewRows.join("\n")}
                    </pre>
                  </aside>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-line px-3 py-2 text-[10px] uppercase tracking-widest text-muted md:px-6 md:text-xs">
                <span>
                  offset: {activeByteIndex !== null ? `0x${formatOffset(activeByteIndex, 0)}` : "---"}
                </span>
                {activeByteValue !== null && (
                  <>
                    <span className="text-line">·</span>
                    <span className="text-foreground">
                      0x{byteToHex(activeByteValue)} · {activeByteValue} · &apos;
                      {byteToPrintableAscii(activeByteValue)}&apos; ·{" "}
                      {byteToBinary(activeByteValue)}
                    </span>
                  </>
                )}
                <span className="text-line">·</span>
                <span>
                  patched:{" "}
                  <span className={patchedBytes.size > 0 ? "text-accent" : "text-muted"}>
                    {patchedBytes.size}
                  </span>
                </span>
                <span className="text-line">·</span>
                <span className="text-muted">{entropyBar}</span>
                {cursorIndex !== null && (
                  <>
                    <span className="text-line">·</span>
                    <span className="text-muted">
                      esc exit · ←→↑↓ move · hex edit · r repair
                    </span>
                  </>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
