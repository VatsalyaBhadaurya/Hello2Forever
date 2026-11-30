"use client";

import { useState } from "react";
import { analyze, type Signals } from "@/lib/vats";
import { ResultView, type ResultData } from "./result-view";

const DEFAULTS: Signals = {
  A: 0.55,
  S: 0.57,
  V: 0.4,
  hours: 3,
  latency: 2,
  online: false,
};

type SliderDef = {
  key: "A" | "S" | "V" | "hours" | "latency";
  label: string;
  hint: string;
  min: number;
  max: number;
  step: number;
  fmt: (v: number) => string;
};

const SLIDERS: SliderDef[] = [
  { key: "A", label: "Responsiveness", hint: "How often you turn toward each other's bids", min: 0, max: 1, step: 0.01, fmt: (v) => `${Math.round(v * 100)}%` },
  { key: "S", label: "Balance", hint: "How evenly you both reach out first", min: 0, max: 1, step: 0.01, fmt: (v) => `${Math.round(v * 100)}%` },
  { key: "V", label: "Openness", hint: "How fast you move from facts to feelings", min: 0, max: 1, step: 0.01, fmt: (v) => `${Math.round(v * 100)}%` },
  { key: "hours", label: "Time together", hint: "Leisure hours per week, in person or on call", min: 0.5, max: 12, step: 0.5, fmt: (v) => `${v} h/wk` },
  { key: "latency", label: "Reply speed", hint: "Typical hours to reply", min: 0.1, max: 24, step: 0.1, fmt: (v) => (v < 1 ? `${Math.round(v * 60)} min` : `${v.toFixed(1)} h`) },
];

export function SlidersPanel() {
  const [s, setS] = useState<Signals>(DEFAULTS);
  const [result, setResult] = useState<ResultData | null>(null);
  const [busy, setBusy] = useState(false);

  function run() {
    setBusy(true);
    // defer so the UI can paint the busy state before the MC runs
    setTimeout(() => {
      const a = analyze(s, 5000);
      setResult({
        signals: a.signals,
        steps: a.stage.steps,
        product: a.stage.product,
        pLtr: a.pLtr,
        funnel: a.funnel,
        levers: a.levers,
      });
      setBusy(false);
    }, 30);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="rounded-2xl border border-paper-line bg-paper p-6 shadow-card">
        <h2 className="font-serif text-xl font-bold text-ink">
          Set the dials
        </h2>
        <p className="mt-1 text-sm text-ink-soft">
          No upload, no account — this runs entirely in your browser.
        </p>

        <div className="mt-5 space-y-5">
          {SLIDERS.map((def) => (
            <div key={def.key}>
              <div className="flex items-baseline justify-between">
                <label className="text-sm font-medium text-ink">{def.label}</label>
                <span className="font-serif text-sm font-bold text-vblue">
                  {def.fmt(s[def.key] as number)}
                </span>
              </div>
              <input
                type="range"
                min={def.min}
                max={def.max}
                step={def.step}
                value={s[def.key] as number}
                onChange={(e) => setS({ ...s, [def.key]: Number(e.target.value) })}
                className="mt-1.5 w-full accent-vblue"
              />
              <p className="text-xs text-ink-soft/80">{def.hint}</p>
            </div>
          ))}

          <label className="flex items-center gap-2.5 text-sm text-ink">
            <input
              type="checkbox"
              checked={s.online}
              onChange={(e) => setS({ ...s, online: e.target.checked })}
              className="h-4 w-4 accent-vblue"
            />
            We met online
          </label>
        </div>

        <button
          onClick={run}
          disabled={busy}
          className="mt-6 w-full rounded-full bg-vblue px-6 py-3 text-sm font-medium text-white shadow-card transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          {busy ? "Thinking…" : result ? "Recalculate" : "See my reflection"}
        </button>
      </div>

      <div>
        {result ? (
          <ResultView data={result} source="sliders" />
        ) : (
          <div className="flex h-full min-h-[320px] items-center justify-center rounded-2xl border border-dashed border-paper-line bg-paper-soft/40 p-8 text-center text-sm text-ink-soft">
            Set the dials and press <span className="mx-1 font-medium text-vblue">See my reflection</span> to explore which habits move the odds.
          </div>
        )}
      </div>
    </div>
  );
}
