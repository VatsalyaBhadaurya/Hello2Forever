# From Hello to Forever

**Live: [hello2forever.vatsalyaaa.me](https://hello2forever.vatsalyaaa.me)**

A research companion website for the paper *From Hello to Forever: A Stochastic
Hazard Model of Conversation-to-Relationship Transition* by Vatsalya Bhadaurya.

Every long-term relationship began as a conversation, but very few conversations
become long-term relationships. The paper models that gap, and this site makes
the model readable, interactive, and a little bit playful.

## What the project is

The paper introduces **VATS**, a discrete-time competing-risks hazard model over
five relationship stages (Contact, Rapport, Dating, Committed, Long-term) driven
by four observable interaction signals, **V**elocity of self-disclosure,
**A**ttunement to bids for connection, **T**ime invested, and **S**ymmetry of
initiation, plus a latent dyadic chemistry term. In a simulation of 100,000
synthetic dyads, 7.1% of sustained conversations reach a two-year relationship,
and attunement dominates: turning toward each other at least 70% of the time
makes a couple 14x more likely to get there.

The website presents this three ways:

- **The Model.** An interactive walk through the stage chain, the funnel, the
  four-week cliff, attunement-split survival curves, the chemistry ceiling, and
  an attunement by symmetry heatmap. Every figure is generated from the paper's
  own simulator, so the site and the paper always report the same numbers.
- **The Paper.** A login-gated, personally watermarked reader that renders the
  PDF to canvas and resists casual copying.
- **Test your forever.** A reflection tool. Move sliders, or (with consent)
  analyze a chat export, to see which habits move the odds. Reflection first,
  with an opt-in playful forecast. Chat text is processed in memory and never
  stored.

## The implementation

The paper's model is implemented as a standalone, reproducible codebase on the
[`implementation`](https://github.com/VatsalyaBhadaurya/Hello2Forever/tree/implementation)
branch: the hazard model, the stage-product estimator, the Monte Carlo
simulation, the predictability analysis, and the figure generation. The website
links to it from the Model page and the header.

## How it works

- **Live data.** `scripts/gen_model_data.py` runs the paper's simulator and
  writes `src/data/model-data.json`, which every chart reads.
- **The estimator in the browser.** `src/lib/vats.ts` is a faithful port of the
  simulator, so the slider tool runs entirely client-side.
- **The gate.** `/api/paper` and `/api/analyze` verify Firebase ID tokens
  directly against Google's public keys (via `jose`), so the server needs no
  service-account secret.

## Tech

Next.js (App Router, TypeScript) · Tailwind CSS · Framer Motion · Firebase Auth
· pdf.js · hand-built SVG figures · deployed on Vercel.

## Repository layout

```
src/app         routes (landing, model, paper, test, api, social image)
src/components   header, hero, model figures, paper reader, test tool
src/lib          vats estimator, chat parsing, token verification, model data
paper            the source paper (PDF, Overleaf source, simulator)
scripts          regenerate model data from the simulator
```

## Credits

Paper, model, and site by **Vatsalya Bhadaurya**. All quantitative results are
properties of a calibrated model, not empirical claims about real couples. The
model must not be used to score a real person without consent; see the paper's
ethics section.
