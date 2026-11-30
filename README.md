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
- [ ] **M2** — protected paper reader
- [ ] **M3** — model storytelling & interactive figures
- [ ] **M4** — "Test your forever" tool

## Ethics note

The model must not be used to score a real person without consent. The "Test
your forever" tool is a reflection aid built on a _calibrated_ model (not fitted
to real couples), processes input with explicit consent, and never stores raw
messages. See the paper's Ethics section.
