"""The VATS hazards and the closed-form stage-product estimator."""
import numpy as np

from .config import (
    ALPHA,
    DELTA,
    GAMMA,
    LTR_WEEKS,
    MU,
    SD,
    LOGL_MU,
    LOGL_SD,
    B_ADV,
    B_DIS,
)


def zscore_one(sig):
    """Standardise a single dyad's signals (dict of scalars)."""
    return dict(
        A=(sig["A"] - MU["A"]) / SD["A"],
        S=(sig["S"] - MU["S"]) / SD["S"],
        V=(sig["V"] - MU["V"]) / SD["V"],
        L=(np.log(sig["L"]) - LOGL_MU) / LOGL_SD,
        online=1.0 if sig.get("online") else 0.0,
        u=sig.get("u", 0.0),
    )


def _lin(beta, z):
    return sum(beta[k] * z[k] for k in beta)


def stage_product(sig):
    """Proposition 1: the probability of reaching S4 for locally constant hazards,

        P(LTR) = prod_{k=0..2} a_k / (a_k + d_k)  *  (1 - d3) ** 104,

    evaluated with the hour gates fully open and average chemistry (u = 0).
    This is an upper bound on the true probability. Returns the four readable
    stage probabilities and their product.
    """
    z = zscore_one(sig)
    la, ld = _lin(B_ADV, z), _lin(B_DIS, z)
    steps = []
    for k in range(3):
        a = np.exp(ALPHA[k] + la + GAMMA[k] - 0.6)  # gate open
        d = np.exp(DELTA[k] + ld)
        steps.append(float(a / (a + d)))
    d3 = np.exp(DELTA[3] + ld)
    p3 = d3 / (1 + d3)
    steps.append(float((1 - p3) ** LTR_WEEKS))
    return dict(steps=steps, product=float(np.prod(steps)))
