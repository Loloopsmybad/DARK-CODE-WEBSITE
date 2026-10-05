// Seeded 3D ASCII insect generator.
// Point-cloud mesh + z-buffer projector ported from the draggable ASCII wasp
// renderer in projects2 (index.html "3D ASCII WASP RENDERER"), parameterised
// with a PRNG so each seed yields a different specimen.

export type Wing = {
  side: number;
  x0: number;
  y0: number;
  length: number;
  width: number;
  sweep: number;
  phase: number;
};

export type Specimen = {
  name: string;
  era: string;
  extinct: boolean;
  mesh: number[]; // [x, y, z, nx, ny, nz, material] * n
  wings: Wing[];
  yawSpeed: number;
  flapSpeed: number;
};

export const SPECIMEN_INTERVAL_MS = 30 * 60 * 1000; // seed rotates every 30 min (60*60*1000 for 1 hr)

export function seedFromTime(now = Date.now()): number {
  return Math.floor(now / SPECIMEN_INTERVAL_MS);
}

export function seedLabel(seed: number): string {
  return `0x${(seed >>> 0).toString(16).toUpperCase().padStart(8, "0")}`;
}

function mulberry32(a: number) {
  let s = a | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function add(
  m: number[],
  x: number,
  y: number,
  z: number,
  nx: number,
  ny: number,
  nz: number,
  mat: number,
) {
  const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
  m.push(x, y, z, nx / l, ny / l, nz / l, mat);
}

function ellipsoid(
  m: number[],
  cx: number,
  cy: number,
  cz: number,
  rx: number,
  ry: number,
  rz: number,
  mat: number,
  n = 18,
) {
  for (let i = 0; i <= n; i++) {
    const th = (Math.PI * i) / n;
    const s = Math.sin(th);
    const co = Math.cos(th);
    const k = Math.max(2, Math.round(2 * n * s));
    for (let j = 0; j < k; j++) {
      const ph = (6.2832 * j) / k;
      const uy = s * Math.cos(ph);
      const uz = s * Math.sin(ph);
      add(m, cx + co * rx, cy + uy * ry, cz + uz * rz, co / rx, uy / ry, uz / rz, mat);
    }
  }
}

function segment(
  m: number[],
  a: [number, number, number],
  b: [number, number, number],
  mat: number,
  n = 20,
) {
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    add(m, a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, 0, 1, 0, mat);
  }
}

type SpeciesCfg = {
  name: string;
  era: string;
  extinct: boolean;
  abdomenLength: number;
  abdomenRadius: number;
  abdomenStripes: boolean;
  thorax: [number, number, number];
  head: number;
  mandibles: number;
  legs: number;
  legSpread: number;
  antennae: number;
  wingPairs: 0 | 1 | 2;
  wingLength: number;
  wingWidth: number;
  wingSweep: number;
  yawSpeed: number;
  flapSpeed: number;
};

const SPECIES: SpeciesCfg[] = [
  {
    name: "vespa vulgaris", era: "common wasp · extant", extinct: false,
    abdomenLength: 3.3, abdomenRadius: 0.78, abdomenStripes: true,
    thorax: [0.9, 0.72, 0.72], head: 0.55, mandibles: 0.14, legs: 3, legSpread: 1,
    antennae: 1.1, wingPairs: 1, wingLength: 3, wingWidth: 0.5, wingSweep: 1.5,
    yawSpeed: 0.02, flapSpeed: 0.45,
  },
  {
    name: "lucanus cervus", era: "stag beetle · extant", extinct: false,
    abdomenLength: 2.6, abdomenRadius: 1.05, abdomenStripes: false,
    thorax: [1.1, 0.8, 0.85], head: 0.7, mandibles: 0.34, legs: 3, legSpread: 1.1,
    antennae: 0.6, wingPairs: 1, wingLength: 1.7, wingWidth: 0.95, wingSweep: 1.1,
    yawSpeed: 0.016, flapSpeed: 0.3,
  },
  {
    name: "anax imperator", era: "emperor dragonfly · extant", extinct: false,
    abdomenLength: 4.6, abdomenRadius: 0.34, abdomenStripes: true,
    thorax: [0.8, 0.62, 0.62], head: 0.5, mandibles: 0.1, legs: 3, legSpread: 0.8,
    antennae: 0.3, wingPairs: 2, wingLength: 3.4, wingWidth: 0.42, wingSweep: 1.7,
    yawSpeed: 0.018, flapSpeed: 0.5,
  },
  {
    name: "attacus atlas", era: "atlas moth · extant", extinct: false,
    abdomenLength: 2.4, abdomenRadius: 0.6, abdomenStripes: true,
    thorax: [1, 0.8, 0.8], head: 0.45, mandibles: 0.06, legs: 3, legSpread: 0.9,
    antennae: 0.9, wingPairs: 2, wingLength: 2.6, wingWidth: 1.3, wingSweep: 1.2,
    yawSpeed: 0.014, flapSpeed: 0.35,
  },
  {
    name: "meganeura monyi", era: "giant dragonfly · extinct · 300 MYA", extinct: true,
    abdomenLength: 5.4, abdomenRadius: 0.38, abdomenStripes: true,
    thorax: [0.9, 0.68, 0.68], head: 0.54, mandibles: 0.12, legs: 3, legSpread: 0.85,
    antennae: 0.35, wingPairs: 2, wingLength: 4.4, wingWidth: 0.5, wingSweep: 2,
    yawSpeed: 0.013, flapSpeed: 0.4,
  },
  {
    name: "titanomyrma gigantea", era: "giant ant · extinct · 50 MYA", extinct: true,
    abdomenLength: 3.4, abdomenRadius: 0.85, abdomenStripes: false,
    thorax: [0.75, 0.55, 0.55], head: 0.6, mandibles: 0.2, legs: 3, legSpread: 1.15,
    antennae: 1.3, wingPairs: 0, wingLength: 0, wingWidth: 0, wingSweep: 0,
    yawSpeed: 0.02, flapSpeed: 0.4,
  },
  {
    name: "eutryzoitarus felix", era: "trilobite · extinct · 450 MYA", extinct: true,
    abdomenLength: 3.8, abdomenRadius: 1.15, abdomenStripes: true,
    thorax: [1.3, 0.5, 1.2], head: 0.75, mandibles: 0, legs: 5, legSpread: 1.4,
    antennae: 0.7, wingPairs: 0, wingLength: 0, wingWidth: 0, wingSweep: 0,
    yawSpeed: 0.015, flapSpeed: 0.3,
  },
  {
    name: "palaeodictyoptera", era: "beaked fly · extinct · 310 MYA", extinct: true,
    abdomenLength: 3.6, abdomenRadius: 0.5, abdomenStripes: true,
    thorax: [0.85, 0.6, 0.6], head: 0.48, mandibles: 0.26, legs: 3, legSpread: 0.9,
    antennae: 1.4, wingPairs: 2, wingLength: 3, wingWidth: 0.8, wingSweep: 1.6,
    yawSpeed: 0.016, flapSpeed: 0.38,
  },
];

export function generateSpecimen(seed: number): Specimen {
  const rng = mulberry32(seed * 2654435761 + 12345);
  const cfg = SPECIES[Math.floor(rng() * SPECIES.length)];
  const j = (v: number, amt = 0.16) => v * (1 - amt / 2 + rng() * amt);

  const m: number[] = [];
  const segs = 64;
  const len = j(cfg.abdomenLength);
  const radius = j(cfg.abdomenRadius);

  // abdomen — tapered segmented tube
  for (let i = 0; i <= segs; i++) {
    const u = i / segs;
    const x = 0.15 - u * len;
    const r =
      radius *
      Math.pow(Math.sin(Math.PI * Math.min(1, u * 0.93 + 0.035)), 0.7) *
      (1 - 0.2 * u);
    const k = Math.max(3, Math.round(90 * r));
    const mat = cfg.abdomenStripes && Math.floor(u * 8) % 2 ? 1 : 0;
    for (let j2 = 0; j2 < k; j2++) {
      const ph = (6.2832 * j2) / k;
      add(m, x, -0.1 + r * Math.cos(ph), r * Math.sin(ph), 0.2, Math.cos(ph), Math.sin(ph), mat);
    }
  }
  if (cfg.mandibles > 0 && !cfg.name.startsWith("eutryzo")) {
    segment(m, [-len + 0.4, -0.15, 0], [-len - 0.45, -0.5, 0], 1, 10); // stinger/beak
  }

  // thorax + head + eyes
  const [tx, ty, tz] = cfg.thorax;
  ellipsoid(m, 1.45, 0.1, 0, j(tx), j(ty), j(tz), 2, 26);
  const hs = j(cfg.head);
  ellipsoid(m, 2.65, 0.15, 0, hs, hs * 0.9, hs, 0, 18);
  ellipsoid(m, 2.9, 0.32, 0.4, 0.2, 0.22, 0.18, 3, 8);
  ellipsoid(m, 2.9, 0.32, -0.4, 0.2, 0.22, 0.18, 3, 8);
  if (cfg.mandibles > 0) {
    const md = cfg.mandibles;
    for (const s of [-1, 1]) {
      segment(m, [3.1, -0.1, s * md * 1.1], [3.1 + md * 3.4, -0.1 + md, s * md * 1.6], 1, 10);
    }
  }

  // antennae
  if (cfg.antennae > 0) {
    const a = j(cfg.antennae);
    for (const s of [-1, 1]) {
      segment(m, [3, 0.55, s * 0.2], [3 + a * 0.65, 1, s * 0.6], 4, 12);
      segment(m, [3 + a * 0.65, 1, s * 0.6], [3 + a, 0.75, s * 1], 4, 10);
    }
  }

  // legs — 3 pairs (5 for trilobite fringe)
  const legN = cfg.legs;
  for (const s of [-1, 1]) {
    for (let i = 0; i < legN; i++) {
      const lx = 1.9 - i * (0.9 / Math.max(1, legN - 1) || 0) - (legN === 5 ? i * 0.55 : i * 0.5);
      const spread = j(cfg.legSpread, 0.2);
      const knee: [number, number, number] = [lx + 0.4, -1, s * spread * 1.15];
      const foot: [number, number, number] = [lx + 0.9, -1.6, s * spread * 1.3];
      segment(m, [lx, -0.55, s * spread * 0.35], knee, 4, 26);
      segment(m, knee, foot, 4, 26);
    }
  }

  // wings
  const wings: Wing[] = [];
  if (cfg.wingPairs > 0) {
    const L = j(cfg.wingLength);
    const W = j(cfg.wingWidth);
    const sw = j(cfg.wingSweep);
    wings.push({ side: 1, x0: 1.3, y0: 0.65, length: L, width: W, sweep: sw, phase: 0 });
    wings.push({ side: -1, x0: 1.3, y0: 0.65, length: L, width: W, sweep: sw, phase: 0 });
    if (cfg.wingPairs === 2) {
      wings.push({ side: 1, x0: 1, y0: 0.55, length: L * 0.78, width: W * 0.7, sweep: sw * 0.62, phase: -0.12 });
      wings.push({ side: -1, x0: 1, y0: 0.55, length: L * 0.78, width: W * 0.7, sweep: sw * 0.62, phase: -0.12 });
    }
  }

  return {
    name: cfg.name,
    era: cfg.era,
    extinct: cfg.extinct,
    mesh: m,
    wings,
    yawSpeed: cfg.yawSpeed,
    flapSpeed: cfg.flapSpeed,
  };
}
