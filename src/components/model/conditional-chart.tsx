import { model, STAGE, CHART, pct } from "@/lib/model-data";

const cond = model.cond_on_stage; // 4 values S0..S3

const W = 420;
const H = 220;
const PAD_B = 34;
const PAD_T = 20;
const PAD_L = 12;
const slot = (W - PAD_L - 8) / cond.length;
const barW = slot * 0.56;

export function ConditionalChart() {
  const plotH = H - PAD_B - PAD_T;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Forecast after surviving each stage">
      {/* coin-flip line */}
      <line x1={PAD_L} y1={PAD_T + plotH * 0.5} x2={W - 8} y2={PAD_T + plotH * 0.5} stroke={CHART.inkSoft} strokeWidth={0.6} strokeDasharray="4 3" />
      <text x={PAD_L + 2} y={PAD_T + plotH * 0.5 - 4} fontSize={9} fill={CHART.inkSoft}>coin flip</text>
      {cond.map((v, i) => {
        const x = PAD_L + i * slot + (slot - barW) / 2;
        const h = v * plotH;
        const op = 0.3 + 0.7 * (i / 3);
        return (
          <g key={i}>
            <rect x={x} y={PAD_T + plotH - h} width={barW} height={h} rx={3} fill={CHART.blue} fillOpacity={op} />
            <text x={x + barW / 2} y={PAD_T + plotH - h - 6} textAnchor="middle" fontSize={11.5} fontWeight={600} fill={CHART.ink}>
              {pct(v)}
            </text>
            <text x={x + barW / 2} y={H - 14} textAnchor="middle" fontSize={11} fill={CHART.ink}>
              {STAGE[i].code}
            </text>
            {i > 0 && (
              <text x={PAD_L + i * slot} y={H - 2} textAnchor="middle" fontSize={9.5} fill={CHART.inkSoft}>
                ×{(cond[i] / cond[i - 1]).toFixed(1)}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
