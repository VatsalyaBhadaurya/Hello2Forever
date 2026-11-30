"""Weekly competing-risks simulation of the VATS stage chain."""
import numpy as np

from .config import (
    ALPHA,
    DELTA,
    THETA,
    TAU,
    GAMMA,
    HOUR_MULT,
    B_ADV,
    B_DIS,
    HORIZON,
    LTR_WEEKS,
)
from .features import zscore


def simulate(f, rng, horizon=HORIZON, record=False):
    """Advance a cohort of dyads week by week.

    Each active dyad in stage k either advances, dissolves, or stays, by the
    multinomial competing-risks hazard. A dyad becomes a long-term relationship
    once it has spent ``LTR_WEEKS`` consecutive weeks in stage S3.

    Returns a dict of outcome arrays. With ``record=True`` it also returns the
    weekly survival matrix and per-stage dissolution hazards, used by figures.
    """
    n = len(f["A"])
    z = zscore(f)
    lin_a = sum(B_ADV[k] * z[k] for k in B_ADV)
    lin_d = sum(B_DIS[k] * z[k] for k in B_DIS)

    stage = np.zeros(n, int)
    alive = np.ones(n, bool)
    cumH = np.zeros(n)
    weeks_in_s3 = np.zeros(n)
    ltr = np.zeros(n, bool)
    reached = np.zeros((n, 5), bool)
    reached[:, 0] = True
    end_week = np.full(n, horizon)
    surv_by_week = []
    haz_d = {k: [] for k in range(4)}

    for t in range(horizon):
        act = alive & ~ltr
        if record:
            surv_by_week.append(act | ltr)
        cumH[act] += f["H"][act] * HOUR_MULT[stage[act]]

        la = np.full(n, -np.inf)
        for k in range(3):
            m = act & (stage == k)
            g = GAMMA[k] / (1 + np.exp(-(cumH[m] - THETA[k]) / TAU[k]))
            la[m] = ALPHA[k] + lin_a[m] + g - 0.6
        ld = DELTA[stage] + lin_d

        ea = np.where(np.isfinite(la), np.exp(la), 0.0)
        ed = np.exp(ld)
        denom = 1 + ea + ed
        pa, pd = ea / denom, ed / denom

        r = rng.random(n)
        dis = act & (r < pd)
        adv = act & ~dis & (r < pd + pa)

        if record:
            for k in range(4):
                m = act & (stage == k)
                haz_d[k].append(float(pd[m].mean()) if m.sum() > 200 else None)

        alive[dis] = False
        end_week[dis] = t
        stage[adv] += 1
        for k in range(1, 4):
            reached[adv & (stage == k), k] = True
        in3 = act & ~dis & (stage == 3)
        weeks_in_s3[in3] += 1
        newltr = in3 & (weeks_in_s3 >= LTR_WEEKS)
        ltr[newltr] = True
        reached[newltr, 4] = True

    out = dict(
        ltr=ltr,
        reached=reached,
        stage=stage,
        alive=alive,
        end_week=end_week,
        cumH=cumH,
    )
    if record:
        out["surv"] = np.array(surv_by_week)
        out["haz_d"] = haz_d
    return out
