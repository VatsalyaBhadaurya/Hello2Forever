# From Hello to Forever

**Live: [hello2forever.vatsalyaaa.me](https://hello2forever.vatsalyaaa.me)**

A research companion website for the paper *From Hello to Forever: A Stochastic
Hazard Model of Conversation-to-Relationship Transition* by Vatsalya Bhadaurya.

Every long-term relationship began as a conversation, but very few conversations
become long-term relationships. The paper models that gap, and this site makes
the model readable, interactive, and a little bit playful.

## About

An algorithm now arranges the first conversation that a friend once vouched for,
yet there was no model that stated, in numbers, how a hello becomes a forever.
This project is one answer.

The paper introduces **VATS**, a discrete-time competing-risks hazard model over
five relationship stages (Contact, Rapport, Dating, Committed, Long-term) driven
by four observable interaction signals, **V**elocity of self-disclosure,
**A**ttunement to bids for connection, **T**ime invested, and **S**ymmetry of
initiation, plus a latent dyadic chemistry term that no questionnaire observes.
It is calibrated to effect sizes reported in relationship science and validated
against a Monte Carlo simulation of 100,000 synthetic dyads.

### Key findings

- **7.1%** of sustained conversations become a two-year relationship; **60%**
  end within four weeks.
- Dyads that turn toward each other's bids at least 70% of the time are
  **14x** as likely to get there as those below 40%.
- The forecast climbs from 7% at first chat to **84%** once a couple is
  committed.
- Behaviour alone predicts with AUC **0.84**; the gap to 0.94 is the
  *chemistry ceiling*, the part of attraction behaviour cannot forecast.

## Figures

All figures are generated from the paper's own simulator (seed 2026). The full
set is in [`docs/figures/`](docs/figures); a few below.

**The funnel.** The first transition is the narrow gate: 81% of contacts never
reach Rapport.

![The funnel](docs/figures/funnel.png)

**Attunement separates trajectories.** Splitting the cohort by turn-toward rate
opens a 14x gap in long-term outcomes.

![Survival by attunement](docs/figures/survival.png)

**The chemistry ceiling.** Attunement carries more predictive weight than the
other five signals combined; the hatched bar is what stays unforecastable.

![Signal importance and the chemistry ceiling](docs/figures/importance.png)

**Two levers you can feel.** Raising attunement moves the forecast far more than
raising symmetry by the same amount.

![Attunement by symmetry heatmap](docs/figures/heatmap.png)

## The website

The site presents the model three ways:

- **The Model.** An interactive walk through the stage chain, the funnel, the
  four-week cliff, attunement-split survival curves, the chemistry ceiling, and
  an attunement by symmetry heatmap.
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
simulation, the predictability analysis, and the figure generation. It
reproduces every number in the paper and ships with a regression test. The
website links to it from the Model page and the header.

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
docs/figures     the paper's figures as images
scripts          regenerate model data from the simulator
```

## Links

- Live site: <https://hello2forever.vatsalyaaa.me>
- Repository: <https://github.com/VatsalyaBhadaurya/Hello2Forever>
- Model implementation: <https://github.com/VatsalyaBhadaurya/Hello2Forever/tree/implementation>

## Contributing

Contributions are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md) for the branch
model and setup, and please report security issues privately per the
[security policy](SECURITY.md).

## Code of conduct

This project follows a [Code of Conduct](CODE_OF_CONDUCT.md). By participating
you agree to uphold it.

## License

Licensed under the [Apache License 2.0](LICENSE). Copyright 2026 Vatsalya
Bhadaurya.

## Credits

Paper, model, and site by **Vatsalya Bhadaurya**. All quantitative results are
properties of a calibrated model, not empirical claims about real couples. The
model must not be used to score a real person without consent; see the paper's
ethics section.
