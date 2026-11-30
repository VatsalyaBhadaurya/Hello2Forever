import { model, STAGE, CHART } from "@/lib/model-data";

const n = model.funnel_n;
const maxN = n[0];

const ROW_H = 40;
const BAR_X = 118;
const BAR_MAX = 300;
const COUNT_X = 430;
const START_X = 540;
const PREV_X = 625;

export function FunnelChart() {
  return (
    <svg
      viewBox={`0 0 650 ${STAGE.length * ROW_H + 24}`}
      className="h-auto w-full"
      role="img"
      aria-label="Funnel of dyads reaching each stage"
    >
      <text x={START_X} y={12} textAnchor="end" fontSize={10} fill={CHART.inkSoft} fontStyle="italic">of start</text>
      <text x={PREV_X} y={12} textAnchor="end" fontSize={10} fill={CHART.inkSoft} fontStyle="italic">of prev.</text>
      {STAGE.map((s, i) => {
        const y = 24 + i * ROW_H;
        const w = Math.max((n[i] / maxN) * BAR_MAX, 2);
        const win = i === 4;
        return (
          <g key={s.code}>
            <text x={0} y={y + 15} fontSize={12} fill={CHART.ink} fontWeight={win ? 700 : 400}>
              {s.code} {s.name}
            </text>
            <rect x={BAR_X} y={y} width={w} height={22} rx={4} fill={win ? CHART.blue : CHART.grey} />
            <text x={BAR_X + w + 8} y={y + 16} fontSize={11.5} fill={CHART.ink} fontWeight={win ? 700 : 400}>
              {n[i].toLocaleString()}
            </text>
            <text x={START_X} y={y + 16} textAnchor="end" fontSize={11.5} fill={CHART.ink}>
              {((n[i] / maxN) * 100).toFixed(1)}%
            </text>
            <text x={PREV_X} y={y + 16} textAnchor="end" fontSize={11.5} fill={CHART.inkSoft}>
              {i === 0 ? "–" : `${((n[i] / n[i - 1]) * 100).toFixed(1)}%`}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
