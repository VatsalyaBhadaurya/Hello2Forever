"""VATS: a stochastic hazard model of conversation-to-relationship transition.

Public API:
    stage_product(sig)      closed-form estimator for one dyad (Proposition 1)
    draw(n, rng)            sample a synthetic cohort
    simulate(f, rng, ...)   weekly competing-risks simulation
    run_analysis(seed)      reproduce every number in the paper
    make_figures(R, outdir) regenerate the paper's figures
"""
from .model import stage_product, zscore_one
from .features import draw, zscore
from .simulate import simulate
from .analysis import run_analysis
from .figures import make_figures

__all__ = [
    "stage_product",
    "zscore_one",
    "draw",
    "zscore",
    "simulate",
    "run_analysis",
    "make_figures",
]
