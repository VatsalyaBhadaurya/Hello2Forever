import { model, CHART, BAND_KEYS, pct } from "@/lib/model-data";

type Band = { key: string; label: string; opacity: number };
const BANDS: Band[] = [
  { key: BAND_KEYS.high, label: "High, A ≥ 0.70", opacity: 1 },
  { key: BAND_KEYS.mid, label: "Mid, 0.40–0.70", opacity: 0.55 },
  { key: BAND_KEYS.low, label: "Low, A < 0.40", opacity: 0.3 },
];

const surv = model.surv as Record<string, number[]>;
const ltr = model.surv_ltr_by_band as Record<string, number>;

const POINTS = 27; // weeks 0..104, sampled every 4 weeks
const W = 620;
const H = 250;
const PAD_L = 40;
const PAD_R = 12;
const PAD_T = 12;
const PAD_B = 34;
const plotW = W - PAD_L - PAD_R;
const plotH = H - PAD_T - PAD_B;
const xOf = (i: number) => PAD_L + (i / (POINTS - 1)) * plotW;
const yOf = (v: number) => PAD_T + (1 - v) * plotH;

function path(arr: number[]) {
  return arr
    .slice(0, POINTS)
    .map((v, i) => `${i === 0 ? "M" : "L"}${xOf(i).toFixed(1)},${yOf(v).toFixed(1)}`)
    .join(" ");
}

export function SurvivalChart() {
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Survival by attunement band">
        {[0, 0.25, 0.5, 0.75, 1].map((f) => (
          <g key={f}>
            <line x1={PAD_L} y1={yOf(f)} x2={W - PAD_R} y2={yOf(f)} stroke={CHART.line} strokeWidth={0.6} />
            <text x={PAD_L - 6} y={yOf(f) + 3} textAnchor="end" fontSize={9} fill={CHART.inkSoft}>
              {f * 100}%
            </text>
          </g>
        ))}
        {[0, 26, 52, 78, 104].map((wk) => (
          <text key={wk} x={xOf(wk / 4)} y={H - 16} textAnchor="middle" fontSize={9} fill={CHART.inkSoft}>
            {wk}
          </text>
        ))}
        <text x={(PAD_L + W) / 2} y={H - 2} textAnchor="middle" fontSize={10} fill={CHART.inkSoft}>
          weeks since first contact
        </text>
        {BANDS.map((b) => (
          <path key={b.key} d={path(surv[b.key])} fill="none" stroke={CHART.blue} strokeOpacity={b.opacity} strokeWidth={2} />
        ))}
      </svg>
      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5">
        {BANDS.map((b) => (
          <span key={b.key} className="inline-flex items-center gap-2 text-xs text-ink-soft">
            <span className="h-2.5 w-4 rounded-sm" style={{ background: CHART.blue, opacity: b.opacity }} />
            {b.label}: <strong className="text-ink">{pct(ltr[b.key])}</strong> reach forever
          </span>
        ))}
      </div>
    </div>
  );
}
