"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { Signals, SignalKey } from "@/lib/vats";
import { pct } from "@/lib/model-data";

export type ResultData = {
  signals: Signals;
  steps: number[];
  product: number;
  pLtr: number;
  funnel: number[];
  levers: { key: SignalKey; label: string; from: number; to: number }[];
  confidence?: Record<string, "high" | "medium" | "low">;
  meta?: { messages: number; senders: string[]; spanDays: number };
};

const STAGE_LABELS = ["S₀→S₁", "S₁→S₂", "S₂→S₃", "S₃ holds 2yr"];

export function ResultView({
  data,
  source,
}: {
  data: ResultData;
  source: "sliders" | "chat";
}) {
  const [revealed, setRevealed] = useState(false);
  const levers = [...data.levers].sort((a, b) => b.to - a.to);

  return (
    <div className="rounded-2xl border border-paper-line bg-paper p-6 shadow-card sm:p-8">
      {/* chat meta / confidence */}
      {source === "chat" && data.meta && (
        <div className="mb-5 rounded-xl border border-vblue/20 bg-vblue-wash px-4 py-3 text-xs text-vblue">
          Read {data.meta.messages.toLocaleString()} messages between{" "}
          {data.meta.senders.join(" & ")} over ~{data.meta.spanDays} days.{" "}
          <strong>Nothing was stored</strong> — only these numbers were computed.
        </div>
      )}

      {/* reflection-first */}
      <h2 className="font-serif text-2xl font-bold text-ink">
        What moves your forever
      </h2>
      <p className="mt-2 text-sm text-ink-soft">
        The model&apos;s levers, from most to least powerful for this
        conversation. These are habits, not verdicts.
      </p>

      <ul className="mt-5 space-y-2.5">
        {levers.map((l) => {
          const up = l.to >= l.from;
          const mag = Math.min(1, l.to / Math.max(...levers.map((x) => x.to), 0.01));
          return (
            <li key={l.key} className="rounded-xl border border-paper-line bg-paper-soft/40 px-4 py-3">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-ink">{l.label}</span>
                <span className={`text-sm font-medium ${up ? "text-vblue" : "text-ink-soft"}`}>
                  {pct(l.from)} → {pct(l.to)}
                </span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-paper-line">
                <div className="h-full rounded-full bg-vblue" style={{ width: `${mag * 100}%` }} />
              </div>
            </li>
          );
        })}
      </ul>

      {/* chemistry ceiling */}
      <div className="mt-5 rounded-xl border border-dashed border-vblue/30 bg-vblue-wash/50 px-4 py-3 text-sm text-vblue">
        Behaviour explains about <strong>84%</strong> of what&apos;s
        forecastable here. The rest — chemistry — is something no model, and no
        chat, can see.
      </div>

      {/* forecast toggle */}
      <div className="mt-6">
        {!revealed ? (
          <button
            onClick={() => setRevealed(true)}
            className="inline-flex items-center gap-2 rounded-full border border-vblue/40 bg-paper px-5 py-2.5 text-sm font-medium text-vblue transition-colors hover:bg-vblue-wash"
          >
            Reveal a playful forecast ♥
          </button>
        ) : (
          <AnimatePresence>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="rounded-2xl border border-vblue/25 bg-gradient-to-b from-vblue-wash to-paper p-6"
            >
              <div className="text-center">
                <div className="text-xs uppercase tracking-[0.18em] text-ink-soft">
                  Forever forecast
                </div>
                <div className="mt-1 font-serif text-5xl font-bold text-vblue">
                  {pct(data.pLtr)}
                </div>
                <div className="mt-1 text-xs text-ink-soft">
                  gate-aware simulation · for fun, not a verdict
                </div>
              </div>

              {/* stage-product breakdown */}
              <div className="mt-6 grid grid-cols-4 gap-2">
                {data.steps.map((s, i) => (
                  <div key={i} className="text-center">
                    <div className="mx-auto flex h-24 w-full items-end justify-center rounded-lg bg-paper">
                      <div
                        className="w-full rounded-lg bg-vblue/80"
                        style={{ height: `${Math.max(s * 100, 4)}%` }}
                      />
                    </div>
                    <div className="mt-1 text-sm font-semibold text-ink">
                      {pct(s, 0)}
                    </div>
                    <div className="text-[10px] leading-tight text-ink-soft">
                      {STAGE_LABELS[i]}
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-center text-xs text-ink-soft">
                Four readable stage odds; multiplied they give{" "}
                {pct(data.product)} (the upper bound with time fully invested).
              </p>
            </motion.div>
          </AnimatePresence>
        )}
      </div>

      {/* disclaimer */}
      <p className="mt-6 border-t border-paper-line pt-4 text-[11px] leading-relaxed text-ink-soft/80">
        This is a reflection toy built on a <em>calibrated</em> model — its
        coefficients are choices from relationship science, not fitted to real
        couples. It cannot tell you whether a relationship will last, and a
        short, good relationship is not a failure.{" "}
        {source === "sliders"
          ? "Everything here was computed on your device."
          : "Your messages were analysed in memory and never stored."}
      </p>
    </div>
  );
}
