/**
 * VATS estimator, ported from the paper's vats_sim.py (seed-independent math).
 * Pure and dependency-free so it runs identically on the client (sliders) and
 * the server (chat analysis). Reproduces the worked example exactly:
 *   stage-product steps [0.6921, 0.8919, 0.9097, 0.8447], product 0.4743.
 *
 * All outputs are properties of a calibrated model, NOT predictions about a
 * real relationship. See the paper's Ethics section.
 */

export type Signals = {
  /** Attunement: share of bids turned toward, [0,1]. */
  A: number;
  /** Symmetry of initiation, [0,1]. */
  S: number;
  /** Disclosure velocity, [0,1]. */
  V: number;
  /** Base leisure hours together per week. */
  hours: number;
  /** Median reply latency in hours (>0). */
  latency: number;
  /** Whether the pair met online. */
  online: boolean;
};

// --- calibration constants (identical to vats_sim.py) ---
const MU = { V: 0.4, A: 3 / 5.5, S: 4 / 7 };
const SD = {
  V: Math.sqrt((2 * 3) / (25 * 6)),
  A: Math.sqrt((3 * 2.5) / (5.5 ** 2 * 6.5)),
  S: Math.sqrt(12 / (49 * 8)),
};
const LOGL_MU = Math.log(2);
const LOGL_SD = 1;

const ALPHA = [-3.4, -4.9, -5.1];
const DELTA = [-1.3, -2.7, -3.3, -5.2];
const THETA = [5, 50, 90];
const TAU = [3, 15, 30];
const GAMMA = [0.8, 2.2, 2.0];
const HOUR_MULT = [0.5, 1, 2.2, 3.5];

const B_ADV = { A: 0.55, S: 0.4, V: 0.45, L: -0.2, online: -0.1, u: 1.0 };
const B_DIS = { A: -0.55, S: -0.3, V: -0.15, L: 0.25, online: 0.15, u: -0.6 };

export const LTR_WEEKS = 104;
export const HORIZON = 260;

type Z = { A: number; S: number; V: number; L: number; online: number };

function zscore(s: Signals): Z {
  return {
    A: (s.A - MU.A) / SD.A,
    S: (s.S - MU.S) / SD.S,
    V: (s.V - MU.V) / SD.V,
    L: (Math.log(Math.max(s.latency, 1e-6)) - LOGL_MU) / LOGL_SD,
    online: s.online ? 1 : 0,
  };
}

function linAdvance(z: Z, u: number): number {
  return (
    B_ADV.A * z.A +
    B_ADV.S * z.S +
    B_ADV.V * z.V +
    B_ADV.L * z.L +
    B_ADV.online * z.online +
    B_ADV.u * u
  );
}

function linDissolve(z: Z, u: number): number {
  return (
    B_DIS.A * z.A +
    B_DIS.S * z.S +
    B_DIS.V * z.V +
    B_DIS.L * z.L +
    B_DIS.online * z.online +
    B_DIS.u * u
  );
}

export type StageProduct = {
  /** Per-stage probabilities: [S0→S1, S1→S2, S2→S3, S3 holds 104w]. */
  steps: [number, number, number, number];
  /** Product of the steps — the gate-open upper bound on P(forever). */
  product: number;
};

/**
 * Closed-form stage-product estimator (Proposition 1), evaluated with hour
 * gates fully open and average chemistry (u = 0). This is the paper's
 * "explanation layer": four readable numbers whose product is an upper bound
 * on the true probability.
 */
export function stageProduct(s: Signals): StageProduct {
  const z = zscore(s);
  const la = linAdvance(z, 0);
  const ld = linDissolve(z, 0);
  const steps: number[] = [];
  for (let k = 0; k < 3; k++) {
    const a = Math.exp(ALPHA[k] + la + GAMMA[k] - 0.6);
    const d = Math.exp(DELTA[k] + ld);
    steps.push(a / (a + d));
  }
  const d3 = Math.exp(DELTA[3] + ld);
  const p3 = d3 / (1 + d3);
  steps.push((1 - p3) ** LTR_WEEKS);
  return {
    steps: steps as [number, number, number, number],
    product: steps.reduce((a, b) => a * b, 1),
  };
}

// --- seeded RNG (mulberry32) + standard normal (Box–Muller) ---
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function randn(rng: () => number): number {
  let u = 0;
  let v = 0;
  while (u === 0) u = rng();
  while (v === 0) v = rng();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

export type Simulation = {
  /** Mean P(reaching forever) across replicates. */
  pLtr: number;
  /** Fraction of replicates that reached each stage S0..S4. */
  funnel: [number, number, number, number, number];
};

/**
 * Gate-aware Monte Carlo of one dyad (weekly competing-risks chain), averaging
 * over `reps` replicates. With randomU, latent chemistry is drawn per replicate
 * as N(0, 0.9^2); otherwise u = 0 (average chemistry).
 */
export function monteCarlo(
  s: Signals,
  { reps = 6000, randomU = true, seed = 2026 }: { reps?: number; randomU?: boolean; seed?: number } = {},
): Simulation {
  const rng = mulberry32(seed);
  const z = zscore(s);
  let ltr = 0;
  const reached = [0, 0, 0, 0, 0];

  for (let i = 0; i < reps; i++) {
    const u = randomU ? 0.9 * randn(rng) : 0;
    const la = linAdvance(z, u);
    const ld = linDissolve(z, u);
    let stage = 0;
    let cumH = 0;
    let weeksInS3 = 0;
    let alive = true;
    let isLtr = false;
    const rch = [true, false, false, false, false];

    for (let t = 0; t < HORIZON && alive && !isLtr; t++) {
      cumH += s.hours * HOUR_MULT[stage];
      let ea = 0;
      if (stage < 3) {
        const g = GAMMA[stage] / (1 + Math.exp(-(cumH - THETA[stage]) / TAU[stage]));
        ea = Math.exp(ALPHA[stage] + la + g - 0.6);
      }
      const ed = Math.exp(DELTA[stage] + ld);
      const denom = 1 + ea + ed;
      const pa = ea / denom;
      const pd = ed / denom;
      const r = rng();
      if (r < pd) {
        alive = false;
        break;
      } else if (r < pd + pa) {
        stage++;
        rch[stage] = true;
      }
      if (stage === 3) {
        weeksInS3++;
        if (weeksInS3 >= LTR_WEEKS) isLtr = true;
      }
    }
    if (isLtr) {
      ltr++;
      rch[4] = true;
    }
    for (let k = 0; k < 5; k++) if (rch[k]) reached[k]++;
  }

  return {
    pLtr: ltr / reps,
    funnel: reached.map((x) => x / reps) as [number, number, number, number, number],
  };
}

export type SignalKey = "A" | "S" | "V" | "hours" | "latency" | "online";

export type Analysis = {
  signals: Signals;
  stage: StageProduct;
  pLtr: number;
  funnel: [number, number, number, number, number];
  /** How much P(forever) changes if one lever is improved, others held. */
  levers: { key: SignalKey; label: string; from: number; to: number }[];
};

const CEILING = 0.11; // oracle AUC 0.94 − observable AUC 0.84 (paper)
export { CEILING };

/**
 * Full analysis for a signal set: the stage-product breakdown, a gate-aware
 * Monte Carlo forecast, and a small set of "what moves the needle" levers.
 */
export function analyze(s: Signals, reps = 6000): Analysis {
  const base = monteCarlo(s, { reps, randomU: true, seed: 2026 });
  const stage = stageProduct(s);

  const scenarios: { key: SignalKey; label: string; next: Signals }[] = [
    { key: "A", label: "Turn toward bids more (+0.15)", next: { ...s, A: Math.min(1, s.A + 0.15) } },
    { key: "hours", label: "Double your time together", next: { ...s, hours: s.hours * 2 } },
    { key: "latency", label: "Halve your reply time", next: { ...s, latency: Math.max(0.05, s.latency / 2) } },
    { key: "S", label: "Even out who reaches out (+0.15)", next: { ...s, S: Math.min(1, s.S + 0.15) } },
  ];

  const levers = scenarios.map((sc) => ({
    key: sc.key,
    label: sc.label,
    from: base.pLtr,
    to: monteCarlo(sc.next, { reps: Math.round(reps / 2), randomU: true, seed: 2026 }).pLtr,
  }));

  return { signals: s, stage, pLtr: base.pLtr, funnel: base.funnel, levers };
}
