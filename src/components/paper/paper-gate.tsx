"use client";

import { useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { ProtectedReader } from "./protected-reader";

const ALLOW_UNAUTH =
  process.env.NEXT_PUBLIC_ALLOW_UNAUTH_PAPER === "true";

export function PaperGate() {
  const { user, loading, enabled, signInWithGoogle } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center py-28 text-ink-soft">
        <span className="h-6 w-6 animate-spin rounded-full border-2 border-vblue/30 border-t-vblue" />
      </div>
    );
  }

  if (user) {
    return (
      <ProtectedReader
        getToken={() => user.getIdToken()}
        viewerLabel={user.email ?? user.uid}
      />
    );
  }

  if (ALLOW_UNAUTH) {
    return (
      <ProtectedReader getToken={async () => null} viewerLabel="preview copy" />
    );
  }

  return <LockedState enabled={enabled} onSignIn={signInWithGoogle} />;
}

function LockedState({
  enabled,
  onSignIn,
}: {
  enabled: boolean;
  onSignIn: () => Promise<void>;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handle() {
    setError(null);
    setBusy(true);
    try {
      await onSignIn();
    } catch {
      setError("Sign-in failed. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-lg rounded-2xl border border-paper-line bg-paper-soft/60 px-8 py-12 text-center shadow-card">
      <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-vblue text-white">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
          <rect
            x="5"
            y="11"
            width="14"
            height="9"
            rx="2"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <path
            d="M8 11V8a4 4 0 0 1 8 0v3"
            stroke="currentColor"
            strokeWidth="1.8"
          />
        </svg>
      </div>
      <h2 className="mt-5 font-serif text-2xl font-bold text-ink">
        Sign in to read the paper
      </h2>
      <p className="mt-3 text-sm leading-relaxed text-ink-soft">
        The full paper is shown in a protected reader: rendered to canvas,
        personally watermarked, and resistant to casual copying. Signing in lets
        us watermark your copy so it stays yours.
      </p>

      {enabled ? (
        <>
          <button
            onClick={handle}
            disabled={busy}
            className="mt-6 inline-flex items-center justify-center gap-2 rounded-full bg-vblue px-6 py-3 text-sm font-medium text-white shadow-sm transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            {busy ? "Signing in…" : "Sign in with Google to read"}
          </button>
          {error && <p className="mt-3 text-xs text-vred">{error}</p>}
        </>
      ) : (
        <p className="mt-6 rounded-lg border border-dashed border-vblue/30 bg-vblue-wash/60 px-4 py-3 text-xs text-vblue">
          Login isn&apos;t configured yet. Add your Firebase keys to{" "}
          <code>.env.local</code> to enable the reader.
        </p>
      )}

      <p className="mt-6 text-[11px] leading-relaxed text-ink-soft/70">
        Honest note: no web viewer can prevent a photo of the screen. This
        reader stops selection, copying, right-click and printing, and tags
        every page with your identity so any leak is traceable.
      </p>
    </div>
  );
}
