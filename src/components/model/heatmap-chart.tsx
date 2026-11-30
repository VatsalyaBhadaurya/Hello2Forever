"use client";

import { useState } from "react";
import { model, pct } from "@/lib/model-data";

const levels = model.heat_levels; // symmetry (cols) & attunement (rows)
const heat = model.heat as number[][]; // heat[attunement][symmetry]
const maxV = Math.max(...heat.flat());

// attunement rows top→bottom = high→low
const rowOrder = [...levels.keys()].reverse();

function cellColor(v: number) {
  const t = v / maxV;
  const a = [244, 247, 252];
  const b = [31, 78, 156];
  const c = a.map((x, i) => Math.round(x + (b[i] - x) * t));
  return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
}

export function HeatmapChart() {
  const [hover, setHover] = useState<{ ai: number; si: number } | null>({
    ai: 4,
    si: 2,
  });

  const readout = hover ? heat[hover.ai][hover.si] : null;

  return (
    <div>
      <div className="flex gap-2">
        {/* y axis label */}
        <div className="flex items-center">
          <span className="rotate-180 text-xs text-ink-soft [writing-mode:vertical-rl]">
            Attunement A →
          </span>
        </div>
        <div className="flex-1">
          <div className="grid grid-cols-6 gap-1">
            {rowOrder.map((ai) =>
              levels.map((_, si) => {
                const v = heat[ai][si];
                const active = hover?.ai === ai && hover?.si === si;
                return (
                  <button
                    key={`${ai}-${si}`}
                    onMouseEnter={() => setHover({ ai, si })}
                    onFocus={() => setHover({ ai, si })}
                    className="relative aspect-[4/3] rounded-md text-xs font-medium transition-transform focus:outline-none"
                    style={{
                      background: cellColor(v),
                      color: v > 0.6 * maxV ? "#fff" : "#222",
                      outline: active ? "2px solid #1f4e9c" : "none",
                      transform: active ? "scale(1.04)" : "none",
                    }}
                  >
                    {(v * 100).toFixed(1)}
                  </button>
                );
              }),
            )}
          </div>
          {/* x ticks */}
          <div className="mt-1 grid grid-cols-6 gap-1">
            {levels.map((l) => (
              <span key={l} className="text-center text-[10px] text-ink-soft">
                {l.toFixed(2)}
              </span>
            ))}
          </div>
          <p className="mt-1 text-center text-xs text-ink-soft">Symmetry S →</p>
        </div>
      </div>

      <div className="mt-4 rounded-xl border border-vblue/25 bg-vblue-wash px-4 py-3 text-sm">
        {hover ? (
          <span className="text-ink">
            Attunement{" "}
            <strong className="text-vblue">{levels[hover.ai].toFixed(2)}</strong>{" "}
            · Symmetry{" "}
            <strong className="text-vblue">{levels[hover.si].toFixed(2)}</strong>{" "}
            → forecast{" "}
            <strong className="text-vblue">{pct(readout ?? 0)}</strong>
          </span>
        ) : (
          <span className="text-ink-soft">Hover a cell to read its forecast.</span>
        )}
      </div>
    </div>
  );
}
