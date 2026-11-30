import { model, CHART } from "@/lib/model-data";

const drop = model.perm_drop as [string, number][]; // sorted desc
const ceiling = model.auc_orc - model.auc_obs;
const rows = [...drop, ["Chemistry ceiling", ceiling] as [string, number]];
const maxV = Math.max(...rows.map((r) => r[1]));

const W = 620;
const ROW_H = 30;
const LABEL_W = 150;
const BAR_X = LABEL_W;
const BAR_MAX = W - LABEL_W - 90;

export function CeilingChart() {
  return (
    <svg viewBox={`0 0 ${W} ${rows.length * ROW_H + 10}`} className="h-auto w-full" role="img" aria-label="Signal importance and chemistry ceiling">
      {rows.map(([name, v], i) => {
        const y = 8 + i * ROW_H;
        const w = Math.max((v / maxV) * BAR_MAX, 1);
        const isAtt = name === "Attunement";
        const isCeil = name === "Chemistry ceiling";
        return (
          <g key={name}>
            <text x={LABEL_W - 10} y={y + 14} textAnchor="end" fontSize={11.5} fill={isCeil ? CHART.inkSoft : CHART.ink} fontWeight={isAtt ? 700 : 400}>
              {name}
            </text>
            {isCeil ? (
              <rect x={BAR_X} y={y} width={w} height={20} rx={3} fill="none" stroke={CHART.inkSoft} strokeWidth={1} strokeDasharray="4 2.5" />
            ) : (
              <rect x={BAR_X} y={y} width={w} height={20} rx={3} fill={isAtt ? CHART.blue : CHART.grey} />
            )}
            <text x={BAR_X + w + 8} y={y + 14} fontSize={11} fill={CHART.ink}>
              {v.toFixed(3)}
              {isCeil ? "  (AUC 0.84 → 0.94)" : ""}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
