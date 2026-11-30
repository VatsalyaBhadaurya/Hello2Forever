"""VATS model simulation: conversation -> long-term relationship.
Discrete-time (weekly) competing-risks hazard over stages
S0 Contact, S1 Rapport, S2 Dating, S3 Committed; S4 = LTR (committed >= 104 weeks).
"""
import json
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score

rng = np.random.default_rng(2026)
N = 100_000
HORIZON = 260  # weeks (5 years)
LTR_WEEKS = 104

# ---------- dyad features ----------
def draw(n, rng):
    V = rng.beta(2, 3, n)            # disclosure velocity
    A = rng.beta(3, 2.5, n)          # attunement: turn-toward rate
    S = rng.beta(4, 3, n)            # symmetry of initiation
    H = rng.gamma(2.0, 1.5, n)       # base leisure hours / week together (or on call)
    L = rng.lognormal(np.log(2.0), 1.0, n)  # median reply latency, hours
    online = rng.random(n) < 0.39
    u = rng.normal(0, 0.9, n)        # latent chemistry (unobserved)
    return dict(V=V, A=A, S=S, H=H, L=L, online=online, u=u)

MU = dict(V=0.4, A=3/5.5, S=4/7)
SD = dict(V=np.sqrt(2*3/(25*6)), A=np.sqrt(3*2.5/(5.5**2*6.5)), S=np.sqrt(12/(49*8)))
logL_mu, logL_sd = np.log(2.0), 1.0

# stage parameters: base weekly logits, hours thresholds
ALPHA = np.array([-3.4, -4.9, -5.1])   # advance S0->S1, S1->S2, S2->S3
DELTA = np.array([-1.3, -2.7, -3.3, -5.2])  # dissolve from S0..S3
THETA = np.array([5.0, 50.0, 90.0])     # cumulative-hour thresholds (Hall 2018)
TAU = np.array([3.0, 15.0, 30.0])
GAMMA = np.array([0.8, 2.2, 2.0])
HOUR_MULT = np.array([0.5, 1.0, 2.2, 3.5])  # hours/week scale by stage

B_ADV = dict(A=0.55, S=0.40, V=0.45, L=-0.20, online=-0.10, u=1.0)
B_DIS = dict(A=-0.55, S=-0.30, V=-0.15, L=0.25, online=0.15, u=-0.6)


def zs(f):
    return dict(
        A=(f['A'] - MU['A']) / SD['A'],
        S=(f['S'] - MU['S']) / SD['S'],
        V=(f['V'] - MU['V']) / SD['V'],
        L=(np.log(f['L']) - logL_mu) / logL_sd,
        online=f['online'].astype(float),
        u=f['u'],
    )


def simulate(f, rng, horizon=HORIZON, record=False):
    n = len(f['A'])
    z = zs(f)
    lin_a = sum(B_ADV[k] * z[k] for k in B_ADV)
    lin_d = sum(B_DIS[k] * z[k] for k in B_DIS)
    stage = np.zeros(n, int)
    alive = np.ones(n, bool)
    cumH = np.zeros(n)
    weeks_in_s3 = np.zeros(n)
    ltr = np.zeros(n, bool)
    reached = np.zeros((n, 5), bool); reached[:, 0] = True
    end_week = np.full(n, horizon)
    surv_by_week = []
    haz_d = {k: [] for k in range(4)}
    for t in range(horizon):
        act = alive & ~ltr
        if record:
            surv_by_week.append(act | ltr)
        cumH[act] += f['H'][act] * HOUR_MULT[stage[act]]
        # hazards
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
    out = dict(ltr=ltr, reached=reached, stage=stage, alive=alive, end_week=end_week, cumH=cumH)
    if record:
        out['surv'] = np.array(surv_by_week)
        out['haz_d'] = haz_d
    return out


f = draw(N, rng)
res = simulate(f, rng, record=True)
R = {}
R['p_ltr'] = float(res['ltr'].mean())
R['funnel'] = [float(res['reached'][:, k].mean()) for k in range(5)]
R['funnel_n'] = [int(res['reached'][:, k].sum()) for k in range(5)]

# survival by attunement band (Gottman 33% vs 86%)
bands = {'low (A<0.40)': f['A'] < 0.40, 'mid (0.40-0.70)': (f['A'] >= 0.40) & (f['A'] < 0.70), 'high (A>=0.70)': f['A'] >= 0.70}
R['surv'] = {}
for name, m in bands.items():
    s = res['surv'][:, m].mean(axis=1)
    R['surv'][name] = [round(float(s[w]), 4) for w in range(0, HORIZON, 4)]
R['surv_ltr_by_band'] = {name: float(res['ltr'][m].mean()) for name, m in bands.items()}
R['band_share'] = {name: float(m.mean()) for name, m in bands.items()}

# median time to dissolve for those who dissolve
dis = ~res['alive']
R['median_dissolve_week'] = float(np.median(res['end_week'][dis]))
R['share_dissolved_by_week4'] = float((res['end_week'][dis] < 4).sum() / N)
R['dissolve_week_hist'] = np.bincount(np.minimum(res['end_week'][dis], 52), minlength=53).tolist()

# ---------- grid: P(LTR) over A x S, others at mean, u random ----------
def grid_p(var_overrides, n=20000, seed=7):
    g = np.random.default_rng(seed)
    ff = draw(n, g)
    for k in ('V', 'A', 'S'):
        ff[k] = np.full(n, MU[k])
    ff['H'] = np.full(n, 3.0)
    ff['L'] = np.full(n, 2.0)
    ff['online'] = np.zeros(n, bool)
    for k, v in var_overrides.items():
        ff[k] = np.full(n, v) if not isinstance(v, np.ndarray) else v
    return float(simulate(ff, g)['ltr'].mean())

levels = [0.2, 0.35, 0.5, 0.65, 0.8, 0.9]
R['heat_levels'] = levels
R['heat'] = [[round(grid_p({'A': a, 'S': s}), 4) for s in levels] for a in levels]
R['baseline_mean_dyad'] = grid_p({})

# ---------- tornado: +-1 SD each feature ----------
tor = {}
for k in ('A', 'S', 'V'):
    tor[k] = (grid_p({k: max(0.01, MU[k] - SD[k])}), grid_p({k: min(0.99, MU[k] + SD[k])}))
tor['H'] = (grid_p({'H': 1.5}), grid_p({'H': 6.0}))
tor['L'] = (grid_p({'L': 2.0 * np.e}), grid_p({'L': 2.0 / np.e}))
tor['online'] = (grid_p({'online': np.ones(20000, bool)}), grid_p({'online': np.zeros(20000, bool)}))
R['tornado'] = {k: [round(v[0], 4), round(v[1], 4)] for k, v in tor.items()}

# ---------- hours curve: P(LTR) by base weekly hours ----------
hrs = [0.5, 1, 1.5, 2, 3, 4, 5, 6, 8, 10]
R['hours_curve'] = [[h, round(grid_p({'H': h}), 4)] for h in hrs]

# ---------- predictability: observable vs oracle ----------
X_obs = np.column_stack([zs(f)[k] for k in ('A', 'S', 'V', 'L', 'online')] + [np.log(f['H'])])
X_orc = np.column_stack([X_obs, f['u']])
y = res['ltr'].astype(int)
idx = rng.permutation(N); tr, te = idx[:70000], idx[70000:]
m_obs = LogisticRegression(max_iter=2000).fit(X_obs[tr], y[tr])
m_orc = LogisticRegression(max_iter=2000).fit(X_orc[tr], y[tr])
p_obs = m_obs.predict_proba(X_obs[te])[:, 1]
p_orc = m_orc.predict_proba(X_orc[te])[:, 1]
R['auc_obs'] = float(roc_auc_score(y[te], p_obs))
R['auc_orc'] = float(roc_auc_score(y[te], p_orc))
# Early-signal model: observables + stage reached by week 8 (simulate truncated)
# importance: standardized coefficients (obs model)
names = ['Attunement', 'Symmetry', 'Disclosure velocity', 'Reply latency (log)', 'Met online', 'Weekly hours (log)']
coef = m_obs.coef_[0]
sdX = X_obs[tr].std(axis=0)
R['importance'] = sorted([[n_, round(float(c * s), 3)] for n_, c, s in zip(names, coef, sdX)], key=lambda r: -abs(r[1]))
# permutation-ish drop in AUC
drops = []
for j, n_ in enumerate(names):
    Xp = X_obs[te].copy(); Xp[:, j] = rng.permutation(Xp[:, j])
    drops.append([n_, round(R['auc_obs'] - float(roc_auc_score(y[te], m_obs.predict_proba(Xp)[:, 1])), 4)])
R['perm_drop'] = sorted(drops, key=lambda r: -r[1])

# calibration deciles
q = np.quantile(p_obs, np.linspace(0, 1, 11))
cal = []
for i in range(10):
    m = (p_obs >= q[i]) & (p_obs <= q[i + 1])
    cal.append([round(float(p_obs[m].mean()), 4), round(float(y[te][m].mean()), 4), int(m.sum())])
R['calibration'] = cal
R['brier'] = float(np.mean((p_obs - y[te]) ** 2))

# ---------- updating: P(LTR | survived to stage k) ----------
cond = []
for k in range(4):
    m = res['reached'][:, k]
    cond.append(round(float(res['ltr'][m].mean()), 4))
R['cond_on_stage'] = cond

# ---------- worked example: stage-product for a specific dyad ----------
# Dyad "Aarav & Meera": A=0.80, S=0.70, V=0.55, L=1h, H=4, offline, u=0
ex = dict(A=0.80, S=0.70, V=0.55, L=1.0, online=False, u=0.0)
z = dict(A=(ex['A'] - MU['A']) / SD['A'], S=(ex['S'] - MU['S']) / SD['S'], V=(ex['V'] - MU['V']) / SD['V'],
         L=(np.log(ex['L']) - logL_mu) / logL_sd, online=0.0, u=0.0)
la = sum(B_ADV[k] * z[k] for k in B_ADV); ld = sum(B_DIS[k] * z[k] for k in B_DIS)
steps = []
for k in range(3):
    a = np.exp(ALPHA[k] + la + GAMMA[k] - 0.6)  # past threshold
    d = np.exp(DELTA[k] + ld)
    steps.append(float(a / (a + d)))
d3 = np.exp(DELTA[3] + ld); p3 = d3 / (1 + d3)
steps.append(float((1 - p3) ** LTR_WEEKS))
R['example_steps'] = [round(s, 4) for s in steps]
R['example_product'] = float(np.prod(steps))
R['example_z'] = {k: round(float(v), 3) for k, v in z.items()}
# simulated check for same dyad
g = np.random.default_rng(11); ff = draw(40000, g)
for k, v in ex.items():
    ff[k] = np.full(40000, v) if k != 'online' else np.zeros(40000, bool)
ff['H'] = np.full(40000, 4.0)
R['example_sim'] = float(simulate(ff, g)['ltr'].mean())
# same dyad, chemistry varies (u random) -> distribution
ff['u'] = g.normal(0, 0.9, 40000)
R['example_sim_u_random'] = float(simulate(ff, g)['ltr'].mean())

# avg weekly dissolution hazard by stage (first 52 weeks average where defined)
R['haz_stage_mean'] = {k: float(np.nanmean([x for x in v if x is not None])) for k, v in res['haz_d'].items()}

json.dump(R, open('/home/claude/results.json', 'w'), indent=1)
print(json.dumps({k: v for k, v in R.items() if k not in ('surv', 'dissolve_week_hist')}, indent=1))
