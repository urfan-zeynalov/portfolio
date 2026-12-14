// Heat model for the PCB cooling game: a thin board as a 2D grid of cells.
// Each cell conducts sideways to its neighbours (sheet conductance k_in * t) and loses heat to
// the air from both faces with a local laminar flat-plate h(x). The chip cells generate the power.
// Teaching model with its own board size, not a CFD result.

export const BOARD = { L: 0.1, W: 0.07, t: 1.6e-3 };   // m: length along the flow, width, thickness
export const NX = 40, NY = 28;                          // grid cells
export const DX = BOARD.L / NX;                         // 2.5 mm square cells
export const CHIP = { x0: 12, x1: 17, y0: 12, y1: 17 }; // 12.5 mm square chip, a third of the way along
export const T_AIR = 25;
export const T_MAX = 85;

const K_FR4 = 0.3, K_CU = 401, T_CU = 35e-6;           // W/m·K, W/m·K, m (1 oz copper)
const AIR = { k: 0.02662, nu: 1.702e-5, Pr: 0.7255 };   // air near 40 °C

// layers in parallel along the board
export function kIn(n) {
  return (K_FR4 * (BOARD.t - n * T_CU) + K_CU * n * T_CU) / BOARD.t;
}

// local laminar flat-plate h at each column centre, from the leading edge
export function hColumns(v) {
  const h = new Float64Array(NX);
  for (let i = 0; i < NX; i++) {
    const x = (i + 0.5) * DX;
    const re = v * x / AIR.nu;
    h[i] = 0.332 * Math.sqrt(re) * Math.cbrt(AIR.Pr) * AIR.k / x;
  }
  return h;
}

export function hAverage(v) {
  const re = v * BOARD.L / AIR.nu;
  return 0.664 * Math.sqrt(re) * Math.cbrt(AIR.Pr) * AIR.k / BOARD.L;
}


// ── aluminium heat sink on the chip: four textbook fin shapes with the SAME total fin volume ──
// Layout follows the Fluent study, scaled to this chip: 10 mm tall fins, 3 plates or 9 pins/cones.
// Each shape gets its own h: plates see laminar flow along their length (flat plate); pins and
// cones see cross-flow (cylinder, Hilpert), so the boundary layer restarts on every pin. Dense
// arrays lose some of that: air bypasses the pin block, and the fat cone bases leave ~0.4 mm gaps
// of nearly still air. Efficiencies are the classic fin-efficiency results.
const K_AL = 237;
function CHIP_SIZE() { return 5 * 0.0025; }
const HS = { w: CHIP_SIZE(), L: 0.010 };
const VOL = 212e-9 * (CHIP_SIZE() / 0.010) ** 2;        // the study's 212 mm³, scaled to this chip's footprint
const PIN_ARRAY = 0.62;                                  // bypass around a dense pin array (vs an isolated pin)
const CONE_GAPS = 0.42;                                  // near-still air in the narrow gaps between cone bases

function besselI(nu, x) {                                // modified Bessel function of the first kind
  let sum = 0, term = Math.pow(x / 2, nu);
  for (let k = 1; k <= nu; k++) term /= k;
  for (let k = 0; k < 40; k++) {
    sum += term;
    term *= (x / 2) * (x / 2) / ((k + 1) * (k + 1 + nu));
  }
  return sum;
}

export const SINKS = [
  { id: 'none', name: 'NO HEAT SINK', short: 'NONE' },
  { id: 'rect', name: 'STRAIGHT RECTANGULAR', short: 'RECT', count: 3 },
  { id: 'tri', name: 'STRAIGHT TRIANGULAR', short: 'TRI', count: 3 },
  { id: 'pin', name: 'CYLINDRICAL PIN', short: 'PIN', count: 9 },
  { id: 'cone', name: 'CONICAL PIN', short: 'CONE', count: 9 },
];

// laminar flat plate along the sink (plates)
export function hSink(v) {
  const re = v * HS.w / AIR.nu;
  return 0.664 * Math.sqrt(re) * Math.cbrt(AIR.Pr) * AIR.k / HS.w;
}
// cylinder in cross-flow, Hilpert correlation (pins)
function hCross(v, D) {
  const re = v * D / AIR.nu;
  const [c, m] = re < 4 ? [0.989, 0.33] : re < 40 ? [0.911, 0.385] : re < 4000 ? [0.683, 0.466] : [0.193, 0.618];
  return c * Math.pow(re, m) * Math.cbrt(AIR.Pr) * AIR.k / D;
}

// returns { G (W/K from chip to air through the sink), eta (fin efficiency), h, area (fin area, m²) }
export function sink(id, v) {
  if (id === 'none') return { G: 0, eta: 0, h: 0, area: 0 };
  const L = HS.L, w = HS.w, hb = hSink(v);
  const s = SINKS.find(x => x.id === id), n = s.count, vEach = VOL / n;
  let eta, area, foot, h;
  if (id === 'rect') {
    h = hb;
    const t = vEach / (w * L), m = Math.sqrt(2 * h / (K_AL * t)), Lc = L + t / 2;
    eta = Math.tanh(m * Lc) / (m * Lc); area = 2 * w * Lc; foot = t * w;
  } else if (id === 'tri') {
    h = hb;
    const t = 2 * vEach / (w * L), m = Math.sqrt(2 * h / (K_AL * t)), x = 2 * m * L;
    eta = besselI(1, x) / (m * L * besselI(0, x)); area = 2 * w * Math.sqrt(L * L + (t / 2) ** 2); foot = t * w;
  } else if (id === 'pin') {
    const D = Math.sqrt(4 * vEach / (Math.PI * L));
    h = hCross(v, D) * PIN_ARRAY;
    const m = Math.sqrt(4 * h / (K_AL * D)), Lc = L + D / 4;
    eta = Math.tanh(m * Lc) / (m * Lc); area = Math.PI * D * Lc; foot = Math.PI * D * D / 4;
  } else {
    const D = Math.sqrt(12 * vEach / (Math.PI * L));
    h = hCross(v, D / 2) * CONE_GAPS;
    const m = Math.sqrt(4 * h / (K_AL * D)), x = 2 * Math.SQRT2 * m * L;
    eta = 2 * besselI(2, x) / (Math.SQRT2 * m * L * besselI(1, x)); area = Math.PI * D / 2 * Math.sqrt(L * L + (D / 2) ** 2); foot = Math.PI * D * D / 4;
  }
  const exposed = Math.max(0, w * w - n * foot);
  return { G: n * eta * h * area + hb * exposed, eta, h, area: n * area };
}

const isChip = (i, j) => i >= CHIP.x0 && i < CHIP.x1 && j >= CHIP.y0 && j < CHIP.y1;
const CHIP_CELLS = (CHIP.x1 - CHIP.x0) * (CHIP.y1 - CHIP.y0);

// Gauss-Seidel/SOR steady state: returns the temperature field and the chip's max temperature
export function steady(n, v, power, iters = 900, T0, gSink = 0) {
  const G = kIn(n) * BOARD.t;                 // sheet conductance between square cells, W/K
  const hc = hColumns(v);
  const A = DX * DX;
  const q = power / CHIP_CELLS, gs = gSink / CHIP_CELLS;
  const T = T0 ? Float64Array.from(T0) : new Float64Array(NX * NY).fill(T_AIR);
  const w = 1.85;
  for (let it = 0; it < iters; it++) {
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
      const k = j * NX + i;
      const gl = 2 * hc[i] * A + (isChip(i, j) ? gs : 0);
      let sumG = gl, sumGT = gl * T_AIR;
      if (i > 0) { sumG += G; sumGT += G * T[k - 1]; }
      if (i < NX - 1) { sumG += G; sumGT += G * T[k + 1]; }
      if (j > 0) { sumG += G; sumGT += G * T[k - NX]; }
      if (j < NY - 1) { sumG += G; sumGT += G * T[k + NX]; }
      const src = isChip(i, j) ? q : 0;
      const tn = (sumGT + src) / sumG;
      T[k] += w * (tn - T[k]);
    }
  }
  return { T, chip: chipMax(T) };
}

export function chipMax(T) {
  let m = -Infinity;
  for (let j = CHIP.y0; j < CHIP.y1; j++) for (let i = CHIP.x0; i < CHIP.x1; i++) m = Math.max(m, T[j * NX + i]);
  return m;
}

// one explicit transient step for the live view; heat capacity scaled so the board settles in seconds
export function makeTransient() {
  const T = new Float64Array(NX * NY).fill(T_AIR);
  const Tn = new Float64Array(NX * NY);
  const Ccell = 3e-4;                           // J/K per cell (scaled for gameplay)
  return {
    T,
    step(dt, n, hc, power, gSink = 0) {
      const G = kIn(n) * BOARD.t, A = DX * DX, q = power / CHIP_CELLS, gs = gSink / CHIP_CELLS;
      const gmax = 4 * G + 2 * Math.max(...hc) * A + gs;
      const sub = Math.max(1, Math.ceil(dt * gmax / (0.45 * Ccell)));
      const h = dt / sub;
      for (let s = 0; s < sub; s++) {
        for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
          const k = j * NX + i, t = T[k];
          let flow = 2 * hc[i] * A * (T_AIR - t) + (isChip(i, j) ? q + gs * (T_AIR - t) : 0);
          if (i > 0) flow += G * (T[k - 1] - t);
          if (i < NX - 1) flow += G * (T[k + 1] - t);
          if (j > 0) flow += G * (T[k - NX] - t);
          if (j < NY - 1) flow += G * (T[k + NX] - t);
          Tn[k] = t + h * flow / Ccell;
        }
        T.set(Tn);
      }
      return chipMax(T);
    },
  };
}
