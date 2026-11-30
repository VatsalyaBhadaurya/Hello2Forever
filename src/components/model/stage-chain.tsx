"use client";

import { useState } from "react";
import { model, STAGE, CHART, pct } from "@/lib/model-data";

const cond = model.cond_on_stage; // P(LTR | reached stage k), k = 0..3
const haz = model.haz_stage_mean as Record<string, number>; // weekly dissolve

// node geometry in the SVG viewBox
const NODE_W = 150;
const NODE_H = 66;
const GAP = 40;
const X0 = 12;
const Y = 30;
const xOf = (i: number) => X0 + i * (NODE_W + GAP);
const VB_W = xOf(4) + NODE_W + 12;
const D_Y = 190;

export function StageChain() {
  const [sel, setSel] = useState(0);

  const forecast = sel < 4 ? cond[sel] : 1;
  const weeklyEnd = sel < 4 ? haz[String(sel)] : 0;
  const mult =
    sel > 0 && sel < 4 ? cond[sel] / cond[sel - 1] : sel === 4 ? 1 : null;

  return (
    <div>
      <div className="overflow-x-auto">
        <svg
          viewBox={`0 0 ${VB_W} 250`}
          className="h-auto w-full min-w-[640px]"
          role="img"
          aria-label="VATS stage chain"
        >
          {/* dissolve basin */}
          <rect
            x={X0}
            y={D_Y}
            width={xOf(3) + NODE_W - X0}
            height={44}
            rx={8}
            fill={CHART.red}
            fillOpacity={0.06}
            stroke={CHART.red}
            strokeOpacity={0.5}
          />
          <text
            x={(X0 + xOf(3) + NODE_W) / 2}
            y={D_Y + 27}
            textAnchor="middle"
            fontSize={13}
            fill={CHART.red}
          >
            D · dissolved (ghosted, faded or ended) — absorbing
          </text>

          {STAGE.map((s, i) => {
            const x = xOf(i);
            const active = i === sel;
            const win = i === 4;
            return (
              <g key={s.code}>
                {/* advance arrow */}
                {i < 4 && (
                  <g>
                    <line
                      x1={x + NODE_W}
                      y1={Y + NODE_H / 2}
                      x2={x + NODE_W + GAP}
                      y2={Y + NODE_H / 2}
                      stroke={CHART.inkSoft}
                      strokeWidth={1.2}
                      markerEnd="url(#arrow)"
                    />
                    <text
                      x={x + NODE_W + GAP / 2}
                      y={Y + NODE_H / 2 - 8}
                      textAnchor="middle"
                      fontSize={12}
                      fill={CHART.inkSoft}
                      fontStyle="italic"
                    >
                      {i === 3 ? "2 yr" : `a${i}`}
                    </text>
                  </g>
                )}
                {/* dissolve arrow */}
                {i < 4 && (
                  <line
                    x1={x + NODE_W / 2}
                    y1={Y + NODE_H}
                    x2={x + NODE_W / 2}
                    y2={D_Y}
                    stroke={CHART.red}
                    strokeWidth={1}
                    strokeOpacity={0.55}
                    markerEnd="url(#arrowRed)"
                  />
                )}
                {/* node */}
                <g
                  onClick={() => setSel(i)}
                  className="cursor-pointer"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === "Enter" && setSel(i)}
                >
                  <rect
                    x={x}
                    y={Y}
                    width={NODE_W}
                    height={NODE_H}
                    rx={8}
                    fill={active ? CHART.blueWash : win ? "#eef3fb" : "#ffffff"}
                    stroke={active || win ? CHART.blue : CHART.line}
                    strokeWidth={active ? 2.2 : win ? 1.6 : 1}
                  />
                  <text
                    x={x + NODE_W / 2}
                    y={Y + 26}
                    textAnchor="middle"
                    fontSize={15}
                    fontWeight={700}
                    fill={active || win ? CHART.blue : CHART.ink}
                  >
                    {s.code} {s.name}
                  </text>
                  <text
                    x={x + NODE_W / 2}
                    y={Y + 45}
                    textAnchor="middle"
                    fontSize={11}
                    fill={CHART.inkSoft}
                  >
                    {s.blurb}
                  </text>
                </g>
              </g>
            );
          })}

          <defs>
            <marker
              id="arrow"
              markerWidth={7}
              markerHeight={7}
              refX={5}
              refY={3}
              orient="auto"
            >
              <path d="M0,0 L6,3 L0,6 Z" fill={CHART.inkSoft} />
            </marker>
            <marker
              id="arrowRed"
              markerWidth={7}
              markerHeight={7}
              refX={5}
              refY={3}
              orient="auto"
            >
              <path d="M0,0 L6,3 L0,6 Z" fill={CHART.red} fillOpacity={0.7} />
            </marker>
          </defs>
        </svg>
      </div>

      {/* read-out panel */}
      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <Stat
          label={`Forecast from ${STAGE[sel].code}`}
          value={pct(forecast)}
          hint="P(reaching forever | here)"
          emphasis
        />
        <Stat
          label="Weekly chance it ends here"
          value={sel < 4 ? pct(weeklyEnd) : "—"}
          hint={sel < 4 ? "average dissolve hazard" : "absorbing: success"}
        />
        <Stat
          label="Jump from previous stage"
          value={mult ? `×${mult.toFixed(1)}` : "—"}
          hint={sel === 0 ? "the starting line" : "forecast multiplier"}
        />
      </div>
      <p className="mt-3 text-xs text-ink-soft">
        Click a stage. Each week a dyad advances, dissolves, or stays — surviving
        a stage is what moves the forecast.
      </p>
    </div>
  );
}

function Stat({
  label,
  value,
  hint,
  emphasis,
}: {
  label: string;
  value: string;
  hint: string;
  emphasis?: boolean;
}) {
  return (
    <div
      className={`rounded-xl border px-4 py-3 ${
        emphasis
          ? "border-vblue/30 bg-vblue-wash"
          : "border-paper-line bg-paper-soft/50"
      }`}
    >
      <div className="text-xs text-ink-soft">{label}</div>
      <div
        className={`mt-1 font-serif text-2xl font-bold ${
          emphasis ? "text-vblue" : "text-ink"
        }`}
      >
        {value}
      </div>
      <div className="mt-0.5 text-[11px] text-ink-soft/70">{hint}</div>
    </div>
  );
}
