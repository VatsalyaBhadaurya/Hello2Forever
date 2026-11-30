"""Dyad features: cohort sampling and standardisation."""
import numpy as np

from .config import MU, SD, LOGL_MU, LOGL_SD


def draw(n, rng):
    """Sample ``n`` synthetic dyads from the calibrated cohort distributions."""
    return dict(
        V=rng.beta(2, 3, n),              # disclosure velocity
        A=rng.beta(3, 2.5, n),            # attunement (turn-toward rate)
        S=rng.beta(4, 3, n),              # symmetry of initiation
        H=rng.gamma(2.0, 1.5, n),         # base leisure hours / week
        L=rng.lognormal(LOGL_MU, 1.0, n),  # median reply latency (hours)
        online=rng.random(n) < 0.39,      # met online
        u=rng.normal(0, 0.9, n),          # latent chemistry (unobserved)
    )


def zscore(f):
    """Standardise a cohort's signals to z-scores (vectorised)."""
    return dict(
        A=(f["A"] - MU["A"]) / SD["A"],
        S=(f["S"] - MU["S"]) / SD["S"],
        V=(f["V"] - MU["V"]) / SD["V"],
        L=(np.log(f["L"]) - LOGL_MU) / LOGL_SD,
        online=np.asarray(f["online"], dtype=float),
        u=f["u"],
    )
