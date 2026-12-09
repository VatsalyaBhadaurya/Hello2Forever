# From Hello to Forever

A Stochastic Hazard Model of Conversation-to-Relationship Transition.

[![License: Apache 2.0](https://img.shields.io/badge/License-Apache_2.0-1F4E9C.svg)](LICENSE)
[![Live site](https://img.shields.io/badge/Live-hello2forever.vatsalyaaa.me-2E7D4F.svg)](https://hello2forever.vatsalyaaa.me)
[![Built with Next.js](https://img.shields.io/badge/Next.js-16-111111.svg)](https://nextjs.org)
[![Python](https://img.shields.io/badge/Model-Python-1F4E9C.svg)](implementation)

This repository contains a research paper, an interactive website, and a
reproducible implementation of **VATS**: a model that estimates the probability
that a conversation between two people becomes a committed relationship lasting
at least two years, and identifies which observable features of their
interaction move that probability.

**Live demo:** [hello2forever.vatsalyaaa.me](https://hello2forever.vatsalyaaa.me)

![VATS system architecture](docs/figures/architecture.png)

> **Academic context.** This project was developed as a course project for
> **Deep Learning and Reinforcement Learning (AI-305)** by **Vatsalya Bhadaurya**.

## Overview

Every long-term relationship began as a conversation, but very few conversations
become long-term relationships. **VATS** models that gap as a **discrete-time
competing-risks hazard process** over five relationship stages (Contact,
Rapport, Dating, Committed, Long-term). It is driven by four observable
interaction signals, plus a latent "chemistry" term that no questionnaire
observes:

| Signal | Meaning |
|---|---|
| **V** elocity | how fast self-disclosure deepens |
| **A** ttunement | share of a partner's bids for connection that are answered |
| **T** ime invested | cumulative hours together (acts through a threshold gate) |
| **S** ymmetry | balance of who initiates |

The model is calibrated to effect sizes reported in relationship science and
validated against a Monte Carlo simulation of **100,000 synthetic dyads**.

## System architecture

Each week, the four observable signals and the latent term set two competing
hazards, an **advance** hazard and a **dissolve** hazard, through logistic links.
A weekly Markov chain over the five stages compounds these hazards, over a
horizon of up to 260 weeks, into the final probability `P(LTR)`.

![Stage chain](docs/figures/stage_chain.png)

A closed-form **stage-product estimator** (Proposition 1 in the paper) factorises
that probability into four readable, auditable stage terms:

```
P(LTR) = Π_k  a_k / (a_k + d_k)  ·  (1 - d_3)^104
```

## Key findings

- **7.1%** of sustained conversations become a two-year relationship; **60%**
  end within four weeks.
- Dyads that turn toward each other's bids at least 70% of the time are
  **14x** as likely to reach a long-term relationship as those below 40%.
- The forecast climbs from **7%** at first chat to **84%** once a couple is
  committed.
- Observable behaviour predicts outcomes with an AUC of **0.84**; an oracle that
  also sees latent chemistry reaches **0.94**. The **0.11 gap is the "chemistry
  ceiling"**, the part of attraction that behaviour alone cannot forecast.

## Selected results

Every figure is generated from the model's own simulator (seed 2026). The full
set is in [`docs/figures/`](docs/figures).

**The funnel.** The first transition is the narrow gate: 81% of contacts never
reach Rapport.

![The funnel](docs/figures/funnel.png)

**Attunement separates trajectories.** Splitting the cohort by turn-toward rate
opens a 14x gap in long-term outcomes.

![Survival by attunement band](docs/figures/survival.png)

**The chemistry ceiling.** Attunement carries more predictive weight than the
other observable signals; the hatched bar is what remains unforecastable.

![Signal importance and the chemistry ceiling](docs/figures/importance.png)

## What is in this repository

**The website** presents the model three ways:

- **The Model** — an interactive walkthrough of the stage chain, the funnel, the
  four-week cliff, attunement-split survival curves, the chemistry ceiling, and
  an attunement-by-symmetry surface.
- **The Paper** — a login-gated, personally watermarked reader that renders the
  PDF to canvas and resists casual copying.
- **Test your forever** — an interactive what-if tool. Adjust the signals with
  sliders, or (with explicit consent) analyse a chat export, to see which habits
  move the odds. Input is processed in memory and never stored.

**The implementation** is a standalone, reproducible Python codebase on the
[`implementation`](https://github.com/VatsalyaBhadaurya/Hello2Forever/tree/implementation)
branch: the hazard model, the stage-product estimator, the Monte Carlo
simulation, the predictability analysis, and figure generation. It reproduces
every number in the paper and ships with a regression test.

## How it works

- **Live data.** `scripts/gen_model_data.py` runs the simulator and writes
  `src/data/model-data.json`, which every chart reads, so the site and the paper
  always report the same numbers.
- **The estimator in the browser.** `src/lib/vats.ts` is a faithful port of the
  simulator, so the slider tool runs entirely client-side.
- **Authentication gate.** `/api/paper` and `/api/analyze` verify Firebase ID
  tokens directly against Google's public keys (via `jose`), so the server
  requires no service-account secret.

## Tech stack

Next.js (App Router, TypeScript) · Tailwind CSS · Framer Motion · Firebase
Authentication · pdf.js · Python (NumPy, scikit-learn, Matplotlib) · deployed on
Vercel.

## Repository layout

```
src/app          routes (landing, model, paper, test, api, social image)
src/components    header, hero, model figures, paper reader, test tool
src/lib           estimator, chat parsing, token verification, model data
paper             the source paper (PDF, LaTeX source, simulator)
docs/figures      model figures and architecture diagrams
scripts           regenerate model data from the simulator
implementation    the model as a standalone Python package (separate branch)
```

## Links

- Live site: <https://hello2forever.vatsalyaaa.me>
- Repository: <https://github.com/VatsalyaBhadaurya/Hello2Forever>
- Model implementation: <https://github.com/VatsalyaBhadaurya/Hello2Forever/tree/implementation>

## Contributing and policies

Contributions are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md) for the branch
model and setup, [SECURITY.md](SECURITY.md) for reporting security issues, and
the [Code of Conduct](CODE_OF_CONDUCT.md).

## License

Licensed under the [Apache License 2.0](LICENSE). Copyright 2026 Vatsalya
Bhadaurya.

## Responsible use

All quantitative results are properties of a calibrated model, not empirical
claims about real couples. The model must not be used to score, surveil, or make
decisions about a real person without their consent. See the paper's ethics
section.

---

Paper, model, and site by **Vatsalya Bhadaurya**.
