# Hello2Forever

Web companion for **_From Hello to Forever: A Stochastic Hazard Model of
Conversation-to-Relationship Transition_** by Vatsalya Bhadaurya.

A research-grade but friendly site that presents the paper and lets visitors
explore the model. Built with Next.js + Firebase.

## What's here

- **Landing** — hero + the paper's key findings (`/`)
- **The Model** — interactive walk through the VATS stage chain _(M3)_
- **Paper** — login-gated, watermarked protected reader _(M2)_
- **Test your forever** — reflection-first interactive tool _(M4)_

## Tech stack

- **Next.js 16** (App Router, TypeScript, `src/`)
- **Tailwind CSS v4** (design tokens mirror the paper's palette)
- **Firebase** Auth (Google sign-in) — Firestore/Functions added in later milestones
- **Framer Motion** for motion
- Fonts: **Tinos** (Times-metric serif, matches the paper) + **Inter**

## Getting started

```bash
npm install
cp .env.local.example .env.local   # then fill in your Firebase web config
npm run dev                        # http://localhost:3000
```

The app runs without Firebase config — sign-in simply shows "Login setup
pending" until you add your keys to `.env.local`.

### Enabling Google sign-in

1. Create a project at the [Firebase console](https://console.firebase.google.com/).
2. Add a **Web app**, copy the config into `.env.local`.
3. In **Authentication → Sign-in method**, enable **Google**.

## Project layout

```
src/
  app/            routes (landing, model, paper, test)
  components/     header, footer, hero, auth button, shared UI
  lib/            firebase.ts, auth-context.tsx
paper/            the source paper (PDF, Overleaf source, simulation)
```

## Status

- [x] **M1** — foundation: Next.js + Firebase auth, design tokens, app shell, hero
- [x] **M2** — protected paper reader (canvas render, per-user watermark, login gate)
- [x] **M3** — interactive model story (stage chain, funnel, cliff, survival, ceiling, heatmap)
- [x] **M4** — "Test your forever" tool (sliders + consent-gated chat analysis)

### Test your forever (M4)

Two modes, both reflection-first with an opt-in playful forecast:

- **Sliders** — the VATS estimator (`src/lib/vats.ts`, a faithful port of
  `vats_sim.py`) runs entirely in the browser. No account, no upload.
- **Chat** — requires sign-in and explicit consent. The export is POSTed to
  `POST /api/analyze`, parsed in memory (`src/lib/chat-parse.ts`) to estimate
  the signals, and the raw text is **discarded immediately** — only numbers are
  returned. Nothing is stored.

The result leads with *which habits move the odds* and the chemistry-ceiling
caveat; a toggle reveals a playful forecast with the four-stage breakdown. Every
output is labelled as a calibrated-model reflection, never a verdict.

### Model data (M3)

The `/model` page renders exact figures from the paper's own simulator. Data is
regenerated with:

```bash
python scripts/gen_model_data.py   # runs paper/overleaf_src/vats_sim.py (seed 2026)
```

This writes `src/data/model-data.json`, which every chart imports — so the site
and the paper always report the same numbers.

### Protected reader (M2)

The paper is served only through `GET /api/paper`, which verifies a Firebase ID
token (Firebase Admin) before streaming the PDF — the file lives in `paper/`,
outside `public/`, so it is never statically served. The client renders each
page to `<canvas>` (no selectable text), tiles a per-user **email watermark**
onto every page, and blocks selection, copy, right-click, drag and print, and
obscures the content when the window loses focus.

For local preview before Firebase is configured, set both `ALLOW_UNAUTH_PAPER`
and `NEXT_PUBLIC_ALLOW_UNAUTH_PAPER` to `true` in `.env.local`.

**Honest limits:** no web viewer can stop a phone photo of the screen, and the
PDF bytes still reach the browser to be rendered (extractable from the network
tab by a determined, signed-in user). The watermark makes any such copy
traceable. Rendering pages to images server-side (so raw PDF bytes never leave
the server) is the planned hardening.

## Ethics note

The model must not be used to score a real person without consent. The "Test
your forever" tool is a reflection aid built on a _calibrated_ model (not fitted
to real couples), processes input with explicit consent, and never stores raw
messages. See the paper's Ethics section.
