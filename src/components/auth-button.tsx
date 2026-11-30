"use client";

import { useState } from "react";
import { useAuth } from "@/lib/auth-context";

export function AuthButton() {
  const { user, loading, enabled, signInWithGoogle, logout } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSignIn() {
    setError(null);
    setBusy(true);
    try {
      await signInWithGoogle();
    } catch {
      setError("Sign-in failed. Try again.");
    } finally {
      setBusy(false);
    }
  }

  if (!enabled) {
    return (
      <span
        className="rounded-full border border-paper-line px-3 py-1.5 text-xs text-ink-soft"
        title="Add your Firebase config to .env.local to enable Google sign-in."
      >
        Login setup pending
      </span>
    );
  }

  if (loading) {
    return (
      <span className="h-8 w-20 animate-pulse rounded-full bg-paper-soft" />
    );
  }

  if (user) {
    return (
      <div className="flex items-center gap-2.5">
        {user.photoURL ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={user.photoURL}
            alt={user.displayName ?? "You"}
            className="h-7 w-7 rounded-full ring-1 ring-paper-line"
          />
        ) : (
          <span className="grid h-7 w-7 place-items-center rounded-full bg-vblue text-xs font-semibold text-white">
            {(user.displayName ?? user.email ?? "?").charAt(0).toUpperCase()}
          </span>
        )}
        <button
          onClick={() => logout()}
          className="rounded-full border border-paper-line px-3 py-1.5 text-sm text-ink-soft transition-colors hover:border-vblue/40 hover:text-vblue"
        >
          Sign out
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      {error && <span className="text-xs text-vred">{error}</span>}
      <button
        onClick={handleSignIn}
        disabled={busy}
        className="inline-flex items-center gap-2 rounded-full bg-vblue px-4 py-1.5 text-sm font-medium text-white shadow-sm transition-opacity hover:opacity-90 disabled:opacity-60"
      >
        <GoogleGlyph />
        {busy ? "Signing in…" : "Sign in"}
      </button>
    </div>
  );
}

function GoogleGlyph() {
  return (
    <svg width="14" height="14" viewBox="0 0 18 18" aria-hidden="true">
      <path
        fill="#fff"
        d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.92c1.7-1.57 2.68-3.88 2.68-6.62Z"
        opacity=".9"
      />
      <path
        fill="#fff"
        d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.92-2.26c-.8.54-1.84.86-3.04.86-2.34 0-4.32-1.58-5.03-3.7H.96v2.33A9 9 0 0 0 9 18Z"
        opacity=".75"
      />
      <path
        fill="#fff"
        d="M3.97 10.72a5.4 5.4 0 0 1 0-3.44V4.95H.96a9 9 0 0 0 0 8.1l3.01-2.33Z"
        opacity=".6"
      />
      <path
        fill="#fff"
        d="M9 3.58c1.32 0 2.5.45 3.44 1.35l2.58-2.58C13.47.9 11.43 0 9 0A9 9 0 0 0 .96 4.95l3.01 2.33C4.68 5.16 6.66 3.58 9 3.58Z"
        opacity=".85"
      />
    </svg>
  );
}
