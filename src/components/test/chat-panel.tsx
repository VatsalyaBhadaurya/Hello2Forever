"use client";

import { useRef, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { ResultView, type ResultData } from "./result-view";

export function ChatPanel() {
  const { user, loading, enabled, signInWithGoogle } = useAuth();
  const [consent, setConsent] = useState(false);
  const [online, setOnline] = useState(false);
  const [text, setText] = useState("");
  const [fileName, setFileName] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ResultData | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    setFileName(f.name);
    setText(await f.text());
  }

  async function submit() {
    setError(null);
    if (!consent) {
      setError("Please confirm consent to analyse this chat.");
      return;
    }
    if (!text.trim()) {
      setError("Add a chat export (.txt) or paste some messages first.");
      return;
    }
    setBusy(true);
    try {
      const token = user ? await user.getIdToken() : null;
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          ...(token ? { authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ text, online, consent }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message ?? "Could not analyse this chat. Try another export.");
        return;
      }
      setResult({
        signals: data.result.signals,
        steps: data.result.steps,
        product: data.result.product,
        pLtr: data.result.pLtr,
        funnel: data.result.funnel,
        levers: data.result.levers,
        confidence: data.estimate.confidence,
        meta: data.estimate.meta,
      });
      // drop the raw text from client memory once we have the numbers
      setText("");
      setFileName(null);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <span className="h-6 w-6 animate-spin rounded-full border-2 border-vblue/30 border-t-vblue" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-paper-line bg-paper-soft/60 px-8 py-12 text-center shadow-card">
        <h2 className="font-serif text-2xl font-bold text-ink">
          Sign in to analyse a chat
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-ink-soft">
          Analysing a conversation means handling personal messages, so we ask
          you to sign in first. Prefer not to? The{" "}
          <strong>sliders</strong> work with no account and never touch your
          data.
        </p>
        {enabled ? (
          <button
            onClick={() => signInWithGoogle().catch(() => {})}
            className="mt-6 rounded-full bg-vblue px-6 py-3 text-sm font-medium text-white shadow-sm transition-opacity hover:opacity-90"
          >
            Sign in with Google
          </button>
        ) : (
          <p className="mt-6 rounded-lg border border-dashed border-vblue/30 bg-vblue-wash/60 px-4 py-3 text-xs text-vblue">
            Login isn&apos;t configured yet.
          </p>
        )}
      </div>
    );
  }

  if (result) {
    return (
      <div>
        <ResultView data={result} source="chat" />
        <button
          onClick={() => setResult(null)}
          className="mt-4 text-sm text-vblue hover:underline"
        >
          ← Analyse another chat
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl rounded-2xl border border-paper-line bg-paper p-6 shadow-card sm:p-8">
      <h2 className="font-serif text-xl font-bold text-ink">Analyse a chat</h2>

      <div className="mt-3 rounded-xl border border-vblue/20 bg-vblue-wash px-4 py-3 text-xs leading-relaxed text-vblue">
        <strong>How your data is handled.</strong> Your export is sent over
        HTTPS, parsed in memory to estimate a few interaction signals, and{" "}
        <strong>immediately discarded</strong>. The raw messages are never
        stored, logged, or sent anywhere else; only the resulting numbers come
        back.
      </div>

      <div className="mt-5">
        <input
          ref={fileRef}
          type="file"
          accept=".txt"
          onChange={onFile}
          className="hidden"
        />
        <button
          onClick={() => fileRef.current?.click()}
          className="w-full rounded-xl border border-dashed border-paper-line bg-paper-soft/40 px-5 py-6 text-sm text-ink-soft transition-colors hover:border-vblue/40"
        >
          {fileName ? (
            <span className="text-vblue">Loaded: {fileName}</span>
          ) : (
            <>Upload a chat export (.txt) from WhatsApp → Export chat → Without media</>
          )}
        </button>
        <p className="mt-2 text-center text-xs text-ink-soft/70">
          or paste messages below
        </p>
        <textarea
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setFileName(null);
          }}
          rows={5}
          placeholder="12/31/23, 11:59 PM - Alex: ..."
          className="mt-2 w-full rounded-xl border border-paper-line bg-paper px-4 py-3 text-sm text-ink outline-none focus:border-vblue/50"
        />
      </div>

      <label className="mt-4 flex items-center gap-2.5 text-sm text-ink">
        <input type="checkbox" checked={online} onChange={(e) => setOnline(e.target.checked)} className="h-4 w-4 accent-vblue" />
        We met online
      </label>

      <label className="mt-3 flex items-start gap-2.5 text-sm text-ink">
        <input
          type="checkbox"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          className="mt-0.5 h-4 w-4 accent-vblue"
        />
        <span>
          I consent to analysing this conversation, and I have the right to
          share it. I understand this is a reflection toy, not a verdict.
        </span>
      </label>

      {error && <p className="mt-3 text-sm text-vred">{error}</p>}

      <button
        onClick={submit}
        disabled={busy}
        className="mt-5 w-full rounded-full bg-vblue px-6 py-3 text-sm font-medium text-white shadow-card transition-opacity hover:opacity-90 disabled:opacity-60"
      >
        {busy ? "Analysing…" : "Analyse & reflect"}
      </button>
    </div>
  );
}
