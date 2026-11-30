"""Reproduce every number in the paper from the simulation.

``run_analysis`` returns a results dict with the funnel, the four-week cliff,
attunement-split survival, the attunement x symmetry grid, the tornado, the
hours curve, the predictability / chemistry-ceiling analysis, calibration, the
stage-wise conditional forecast, and the worked example.
"""
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score

from .config import N, HORIZON, LTR_WEEKS, SEED, ALPHA, DELTA, GAMMA, MU, SD, LOGL_MU, LOGL_SD, B_ADV, B_DIS
from .features import draw, zscore
from .simulate import simulate


def _grid_p(var_overrides, n=20000, seed=7):
    """Mean P(LTR) with all signals at the population mean except the overrides."""
    g = np.random.default_rng(seed)
    ff = draw(n, g)
    for k in ("V", "A", "S"):
        ff[k] = np.full(n, MU[k])
    ff["H"] = np.full(n, 3.0)
    ff["L"] = np.full(n, 2.0)
    ff["online"] = np.zeros(n, bool)
    for k, v in var_overrides.items():
        ff[k] = np.full(n, v) if not isinstance(v, np.ndarray) else v
    return float(simulate(ff, g)["ltr"].mean())


def run_analysis(seed=SEED, n=N):
    rng = np.random.default_rng(seed)
    f = draw(n, rng)
    res = simulate(f, rng, record=True)

    R = {}
    R["p_ltr"] = float(res["ltr"].mean())
    R["funnel"] = [float(res["reached"][:, k].mean()) for k in range(5)]
    R["funnel_n"] = [int(res["reached"][:, k].sum()) for k in range(5)]

    # survival by attunement band (Gottman 33% vs 86%)
    bands = {
        "low (A<0.40)": f["A"] < 0.40,
        "mid (0.40-0.70)": (f["A"] >= 0.40) & (f["A"] < 0.70),
        "high (A>=0.70)": f["A"] >= 0.70,
    }
    R["surv"] = {}
    for name, m in bands.items():
        s = res["surv"][:, m].mean(axis=1)
        R["surv"][name] = [round(float(s[w]), 4) for w in range(0, HORIZON, 4)]
    R["surv_ltr_by_band"] = {name: float(res["ltr"][m].mean()) for name, m in bands.items()}
    R["band_share"] = {name: float(m.mean()) for name, m in bands.items()}

    # time to dissolution
    dis = ~res["alive"]
    R["median_dissolve_week"] = float(np.median(res["end_week"][dis]))
    R["share_dissolved_by_week4"] = float((res["end_week"][dis] < 4).sum() / n)
    R["dissolve_week_hist"] = np.bincount(np.minimum(res["end_week"][dis], 52), minlength=53).tolist()

    # attunement x symmetry grid, tornado, hours curve
    levels = [0.2, 0.35, 0.5, 0.65, 0.8, 0.9]
    R["heat_levels"] = levels
    R["heat"] = [[round(_grid_p({"A": a, "S": s}), 4) for s in levels] for a in levels]
    R["baseline_mean_dyad"] = _grid_p({})

    tor = {}
    for k in ("A", "S", "V"):
        tor[k] = (_grid_p({k: max(0.01, MU[k] - SD[k])}), _grid_p({k: min(0.99, MU[k] + SD[k])}))
    tor["H"] = (_grid_p({"H": 1.5}), _grid_p({"H": 6.0}))
    tor["L"] = (_grid_p({"L": 2.0 * np.e}), _grid_p({"L": 2.0 / np.e}))
    tor["online"] = (_grid_p({"online": np.ones(20000, bool)}), _grid_p({"online": np.zeros(20000, bool)}))
    R["tornado"] = {k: [round(v[0], 4), round(v[1], 4)] for k, v in tor.items()}

    hrs = [0.5, 1, 1.5, 2, 3, 4, 5, 6, 8, 10]
    R["hours_curve"] = [[h, round(_grid_p({"H": h}), 4)] for h in hrs]

    # predictability: observable vs oracle
    X_obs = np.column_stack([zscore(f)[k] for k in ("A", "S", "V", "L", "online")] + [np.log(f["H"])])
    X_orc = np.column_stack([X_obs, f["u"]])
    y = res["ltr"].astype(int)
    idx = rng.permutation(n)
    tr, te = idx[:70000], idx[70000:]
    m_obs = LogisticRegression(max_iter=2000).fit(X_obs[tr], y[tr])
    m_orc = LogisticRegression(max_iter=2000).fit(X_orc[tr], y[tr])
    p_obs = m_obs.predict_proba(X_obs[te])[:, 1]
    p_orc = m_orc.predict_proba(X_orc[te])[:, 1]
    R["auc_obs"] = float(roc_auc_score(y[te], p_obs))
    R["auc_orc"] = float(roc_auc_score(y[te], p_orc))

    names = ["Attunement", "Symmetry", "Disclosure velocity", "Reply latency (log)", "Met online", "Weekly hours (log)"]
    coef = m_obs.coef_[0]
    sdX = X_obs[tr].std(axis=0)
    R["importance"] = sorted(
        [[nm, round(float(c * s), 3)] for nm, c, s in zip(names, coef, sdX)],
        key=lambda r: -abs(r[1]),
    )
    drops = []
    for j, nm in enumerate(names):
        Xp = X_obs[te].copy()
        Xp[:, j] = rng.permutation(Xp[:, j])
        drops.append([nm, round(R["auc_obs"] - float(roc_auc_score(y[te], m_obs.predict_proba(Xp)[:, 1])), 4)])
    R["perm_drop"] = sorted(drops, key=lambda r: -r[1])

    q = np.quantile(p_obs, np.linspace(0, 1, 11))
    cal = []
    for i in range(10):
        m = (p_obs >= q[i]) & (p_obs <= q[i + 1])
        cal.append([round(float(p_obs[m].mean()), 4), round(float(y[te][m].mean()), 4), int(m.sum())])
    R["calibration"] = cal
    R["brier"] = float(np.mean((p_obs - y[te]) ** 2))

    # P(LTR | survived to stage k)
    R["cond_on_stage"] = [round(float(res["ltr"][res["reached"][:, k]].mean()), 4) for k in range(4)]

    # worked example: Aarav & Meera
    ex = dict(A=0.80, S=0.70, V=0.55, L=1.0, online=False, u=0.0)
    z = dict(
        A=(ex["A"] - MU["A"]) / SD["A"], S=(ex["S"] - MU["S"]) / SD["S"],
        V=(ex["V"] - MU["V"]) / SD["V"], L=(np.log(ex["L"]) - LOGL_MU) / LOGL_SD,
        online=0.0, u=0.0,
    )
    la = sum(B_ADV[k] * z[k] for k in B_ADV)
    ld = sum(B_DIS[k] * z[k] for k in B_DIS)
    steps = []
    for k in range(3):
        a = np.exp(ALPHA[k] + la + GAMMA[k] - 0.6)
        d = np.exp(DELTA[k] + ld)
        steps.append(float(a / (a + d)))
    d3 = np.exp(DELTA[3] + ld)
    p3 = d3 / (1 + d3)
    steps.append(float((1 - p3) ** LTR_WEEKS))
    R["example_steps"] = [round(s, 4) for s in steps]
    R["example_product"] = float(np.prod(steps))
    R["example_z"] = {k: round(float(v), 3) for k, v in z.items()}

    g = np.random.default_rng(11)
    ff = draw(40000, g)
    for k, v in ex.items():
        ff[k] = np.full(40000, v) if k != "online" else np.zeros(40000, bool)
    ff["H"] = np.full(40000, 4.0)
    R["example_sim"] = float(simulate(ff, g)["ltr"].mean())
    ff["u"] = g.normal(0, 0.9, 40000)
    R["example_sim_u_random"] = float(simulate(ff, g)["ltr"].mean())

    R["haz_stage_mean"] = {
        k: float(np.nanmean([x for x in v if x is not None])) for k, v in res["haz_d"].items()
    }
    return R
