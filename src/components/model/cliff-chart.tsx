import { model, CHART } from "@/lib/model-data";

// hist[i] = dyads dissolving in week i+1
const hist = model.dissolve_week_hist.slice(0, 20);
const maxH = Math.max(...hist);

const W = 420;
const H = 220;
const PAD_L = 42;
const PAD_B = 28;
const PAD_T = 14;
const barW = (W - PAD_L - 8) / hist.length;

export function CliffChart() {
  const plotH = H - PAD_B - PAD_T;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Dissolutions by week">
      {/* y grid */}
      {[0, 0.25, 0.5, 0.75, 1].map((f) => {
        const y = PAD_T + plotH * (1 - f);
        return (
          <g key={f}>
            <line x1={PAD_L} y1={y} x2={W - 8} y2={y} stroke={CHART.line} strokeWidth={0.6} />
            <text x={PAD_L - 6} y={y + 3} textAnchor="end" fontSize={9} fill={CHART.inkSoft}>
              {Math.round((maxH * f) / 1000)}k
            </text>
          </g>
        );
      })}
      {hist.map((v, i) => {
        const h = (v / maxH) * plotH;
        const x = PAD_L + i * barW;
        const early = i < 4;
        return (
          <rect
            key={i}
            x={x + 1}
            y={PAD_T + plotH - h}
            width={barW - 2}
            height={h}
            rx={1.5}
            fill={early ? CHART.blue : CHART.grey}
          />
        );
      })}
      {/* x labels */}
      {[0, 3, 7, 11, 15, 19].map((i) => (
        <text key={i} x={PAD_L + i * barW + barW / 2} y={H - 10} textAnchor="middle" fontSize={9} fill={CHART.inkSoft}>
          {i + 1}
        </text>
      ))}
      <text x={(W + PAD_L) / 2} y={H + 2} textAnchor="middle" fontSize={10} fill={CHART.inkSoft} />
      {/* annotation */}
      <text x={PAD_L + 6.5 * barW} y={PAD_T + 24} fontSize={11} fill={CHART.ink} fontWeight={600}>
        {(model.share_dissolved_by_week4 * 100).toFixed(0)}% of all dyads
      </text>
      <text x={PAD_L + 6.5 * barW} y={PAD_T + 38} fontSize={11} fill={CHART.ink}>
        end in weeks 1–4
      </text>
      <text x={PAD_L + 6.5 * barW} y={PAD_T + 58} fontSize={10} fill={CHART.inkSoft}>
        median ending: week {model.median_dissolve_week.toFixed(0)}
      </text>
    </svg>
  );
}
