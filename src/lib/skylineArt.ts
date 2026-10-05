import { CAMPUS_IMAGE } from "@/content/campusImage";

export type LuminanceImage = { columns: number; rows: number; data: string };
export type DotTone = {
  blackLevel: number;
  whiteRange: number;
  gamma: number;
  isInverted: boolean;
};
export type DotMasks = Uint8Array;

type DotMetrics = { columns: number; rows: number; cellAspect: number };

const DOT_COLUMNS_PER_CELL = 2;
const DOT_ROWS_PER_CELL = 4;
const DOT_SAMPLE_OFFSETS = [0.25, 0.75];
const DITHER_SIZE = 4;
const DITHER_LEVELS = DITHER_SIZE ** 2;
const DITHER_MATRIX = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];
const DOT_BIT_BY_POSITION = [
  [0, 3],
  [1, 4],
  [2, 5],
  [6, 7],
];
const BRAILLE_BLOCK_START = 0x2800;
const DOT_FILL_SHARE = 0.85;

const CAMPUS_TONE: DotTone = {
  blackLevel: 0.05,
  whiteRange: 0.9,
  gamma: 0.8,
  isInverted: true,
};

function clamp(value: number, minimum: number, maximum: number): number {
  return Math.min(maximum, Math.max(minimum, value));
}

function lerp(startValue: number, endValue: number, share: number): number {
  return startValue + (endValue - startValue) * share;
}

function createImageSampler(image: LuminanceImage) {
  const pixels = Uint8Array.from(atob(image.data), (character) => character.charCodeAt(0));
  return (widthShare: number, heightShare: number): number => {
    const sourceX = clamp(widthShare * image.columns - 0.5, 0, image.columns - 1);
    const sourceY = clamp(heightShare * image.rows - 0.5, 0, image.rows - 1);
    const leftColumn = Math.floor(sourceX);
    const topRow = Math.floor(sourceY);
    const rightColumn = Math.min(leftColumn + 1, image.columns - 1);
    const bottomRow = Math.min(topRow + 1, image.rows - 1);
    const pixelAt = (column: number, row: number) => pixels[row * image.columns + column] / 255;
    return lerp(
      lerp(pixelAt(leftColumn, topRow), pixelAt(rightColumn, topRow), sourceX - leftColumn),
      lerp(pixelAt(leftColumn, bottomRow), pixelAt(rightColumn, bottomRow), sourceX - leftColumn),
      sourceY - topRow,
    );
  };
}

function applyToneCurve(value: number, tone: DotTone): number {
  return clamp((value - tone.blackLevel) / tone.whiteRange, 0, 1) ** tone.gamma;
}

function createCampusDotPainter() {
  const sampleImage = createImageSampler(CAMPUS_IMAGE);
  const imageAspect = CAMPUS_IMAGE.columns / CAMPUS_IMAGE.rows;
  return (metrics: DotMetrics): DotMasks => {
    const regionAspect = metrics.columns / (metrics.cellAspect * metrics.rows);
    const visibleWidthShare = Math.min(1, regionAspect / imageAspect);
    const visibleHeightShare = Math.min(1, imageAspect / regionAspect);
    const dotColumns = metrics.columns * DOT_COLUMNS_PER_CELL;
    const dotRows = metrics.rows * DOT_ROWS_PER_CELL;
    const masks = new Uint8Array(metrics.columns * metrics.rows);

    for (let dotRow = 0; dotRow < dotRows; dotRow++) {
      for (let dotColumn = 0; dotColumn < dotColumns; dotColumn++) {
        let brightnessTotal = 0;
        for (const offsetY of DOT_SAMPLE_OFFSETS) {
          for (const offsetX of DOT_SAMPLE_OFFSETS) {
            brightnessTotal += sampleImage(
              ((dotColumn + offsetX) / dotColumns - 0.5) * visibleWidthShare + 0.5,
              0.5 + ((dotRow + offsetY) / dotRows - 0.5) * visibleHeightShare,
            );
          }
        }
        const toneShare = applyToneCurve(brightnessTotal / DOT_SAMPLE_OFFSETS.length ** 2, CAMPUS_TONE);
        const density = CAMPUS_TONE.isInverted ? 1 - toneShare : toneShare;
        const threshold =
          (DITHER_MATRIX[dotRow % DITHER_SIZE][dotColumn % DITHER_SIZE] + 0.5) / DITHER_LEVELS;
        if (density > threshold) {
          const cellIndex =
            Math.floor(dotRow / DOT_ROWS_PER_CELL) * metrics.columns +
            Math.floor(dotColumn / DOT_COLUMNS_PER_CELL);
          masks[cellIndex] |=
            1 << DOT_BIT_BY_POSITION[dotRow % DOT_ROWS_PER_CELL][dotColumn % DOT_COLUMNS_PER_CELL];
        }
      }
    }
    return masks;
  };
}

export function brailleCharacter(mask: number): string {
  return String.fromCodePoint(BRAILLE_BLOCK_START + (mask & 0xff));
}

export function drawBrailleDots(
  context: CanvasRenderingContext2D,
  cellWidth: number,
  cellHeight: number,
  dotMask: number,
  left: number,
  top: number,
): void {
  const dotPitchX = cellWidth / DOT_COLUMNS_PER_CELL;
  const dotPitchY = cellHeight / DOT_ROWS_PER_CELL;
  const dotWidth = dotPitchX * DOT_FILL_SHARE;
  const dotHeight = dotPitchY * DOT_FILL_SHARE;
  for (let dotRow = 0; dotRow < DOT_ROWS_PER_CELL; dotRow++) {
    for (let dotColumn = 0; dotColumn < DOT_COLUMNS_PER_CELL; dotColumn++) {
      const bit = DOT_BIT_BY_POSITION[dotRow][dotColumn];
      if (dotMask & (1 << bit)) {
        context.fillRect(
          left + dotColumn * dotPitchX + (dotPitchX - dotWidth) / 2,
          top + dotRow * dotPitchY + (dotPitchY - dotHeight) / 2,
          dotWidth,
          dotHeight,
        );
      }
    }
  }
}

export const SKYLINE_COLUMNS = 160;
export const SKYLINE_ROWS = 42;
export const SKYLINE_ASPECT = 800 / 420;

let cachedMasks: DotMasks | null = null;

export function getSkylineMasks(): DotMasks {
  if (!cachedMasks) {
    cachedMasks = createCampusDotPainter()({
      columns: SKYLINE_COLUMNS,
      rows: SKYLINE_ROWS,
      cellAspect: 2,
    });
  }
  return cachedMasks;
}
