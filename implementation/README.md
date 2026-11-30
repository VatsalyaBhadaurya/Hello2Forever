# VATS, the paper's model as code

A faithful, reproducible implementation of *From Hello to Forever: A Stochastic
Hazard Model of Conversation-to-Relationship Transition* by Vatsalya Bhadaurya.

This is the `implementation` branch of the
[Hello2Forever](https://github.com/VatsalyaBhadaurya/Hello2Forever) project. The
website on `main` presents and visualizes the model; this directory is the model
itself.

## What it is

**VATS** is a discrete-time competing-risks hazard model over five relationship
stages (Contact, Rapport, Dating, Committed, Long-term), driven by four
observable signals (Velocity, Attunement, Time, Symmetry), two covariates
(reply latency, met-online), and a latent chemistry term. It produces:

- a closed-form **stage-product estimator** (Proposition 1) for one dyad, and
- a weekly **Monte Carlo simulation** over a cohort, with an hour gate.

## Run it

```bash
cd implementation
pip install -r requirements.txt

python run.py            # reproduce results.json + a printed summary (~10s)
python run.py --figures  # also regenerate the paper's figures
pytest                   # check the estimator against the paper's worked example
```

Expected summary (seed 2026):

```
P(long-term relationship)      7.1%
ended within 4 weeks           60%
forecast by stage              7.1% -> 36.8% -> 67.2% -> 84.1%
attunement gap (high vs low)   14x  (16.4% vs 1.2%)
AUC observable -> oracle       0.836 -> 0.943
worked example product         47.4% (Monte Carlo 35.9%)
```

## Layout

```
vats/
  config.py     all calibration constants (intercepts, gate, coefficients)
  features.py   cohort sampling and standardisation
  model.py      the hazards and the stage-product estimator (Proposition 1)
  simulate.py   the weekly competing-risks simulation
  analysis.py   reproduce every number in the paper (funnel, cliff, survival,
                predictability, calibration, worked example, ...)
  figures.py    regenerate the paper's figures
run.py          command-line entry point
tests/          the worked example as a regression test
```

## Using the estimator directly

```python
from vats import stage_product

sig = dict(A=0.80, S=0.70, V=0.55, L=1.0, online=False, u=0.0)
out = stage_product(sig)
print(out["steps"])    # [0.6921, 0.8919, 0.9097, 0.8447]
print(out["product"])  # 0.4743
```

## A note on interpretation

Every coefficient is a calibration choice that reproduces effect sizes reported
in relationship science, not an estimate from data. The outputs are properties
of a calibrated model, not predictions about real couples, and the model must
not be used to score a real person without consent. See the paper's ethics
section.
