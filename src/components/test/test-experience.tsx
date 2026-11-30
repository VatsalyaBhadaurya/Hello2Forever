"use client";

import { useState } from "react";
import { SlidersPanel } from "./sliders-panel";
import { ChatPanel } from "./chat-panel";

type Mode = "choose" | "sliders" | "chat";

export function TestExperience() {
  const [mode, setMode] = useState<Mode>("choose");

  if (mode === "choose") {
    return (
      <div className="grid gap-5 sm:grid-cols-2">
        <ModeCard
          title="Play with the dials"
          tag="No account · private"
          body="Move sliders for responsiveness, balance, openness and time. Everything is computed on your device — nothing is uploaded."
          cta="Use sliders"
          onClick={() => setMode("sliders")}
          primary
        />
        <ModeCard
          title="Reflect on a real chat"
          tag="Sign-in · consent · never stored"
          body="Upload a chat export. We estimate a few interaction signals in memory and discard the text immediately — only the numbers come back."
          cta="Analyse a chat"
          onClick={() => setMode("chat")}
        />
      </div>
    );
  }

  return (
    <div>
      <button
        onClick={() => setMode("choose")}
        className="mb-5 text-sm text-vblue hover:underline"
      >
        ← Back
      </button>
      {mode === "sliders" ? <SlidersPanel /> : <ChatPanel />}
    </div>
  );
}

function ModeCard({
  title,
  tag,
  body,
  cta,
  onClick,
  primary,
}: {
  title: string;
  tag: string;
  body: string;
  cta: string;
  onClick: () => void;
  primary?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className={`group flex flex-col rounded-2xl border p-6 text-left shadow-card transition-transform hover:-translate-y-0.5 ${
        primary ? "border-vblue/30 bg-vblue-wash" : "border-paper-line bg-paper"
      }`}
    >
      <span className="text-xs uppercase tracking-[0.16em] text-ink-soft">
        {tag}
      </span>
      <h3 className="mt-2 font-serif text-xl font-bold text-ink">{title}</h3>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-soft">{body}</p>
      <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-vblue">
        {cta}
        <span className="transition-transform group-hover:translate-x-0.5">→</span>
      </span>
    </button>
  );
}
