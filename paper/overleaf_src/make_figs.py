import json
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.colors import LinearSegmentedColormap
from matplotlib import font_manager as fm
import glob
for f in glob.glob("/usr/share/texmf/fonts/opentype/public/tex-gyre/texgyretermes-*.otf"): fm.fontManager.addfont(f)

R = json.load(open("/home/claude/results.json"))
OUT = "/home/claude/paper/figs/"

plt.rcParams.update({
    "font.family": "serif",
    "font.serif": ["TeX Gyre Termes", "Nimbus Roman", "Times New Roman", "Times", "DejaVu Serif"],
    "mathtext.fontset": "stix",
    "font.size": 9,
    "axes.titlesize": 9.5,
    "axes.labelsize": 9,
    "xtick.labelsize": 8,
    "ytick.labelsize": 8,
    "legend.fontsize": 8,
    "axes.spines.top": False,
    "axes.spines.right": False,
    "axes.linewidth": 0.6,
    "xtick.major.width": 0.6,
    "ytick.major.width": 0.6,
    "savefig.bbox": "tight",
    "savefig.pad_inches": 0.02,
    "pdf.fonttype": 42,
})
BLUE = "#1f4e9c"
BLUE_L = "#8fb0dd"
GREY = "#b9b9b4"
RED = "#b23a3a"
INK = "#222222"
W1 = 6.3   # full width (in)
W2 = 3.05  # half width


def save(fig, name):
    fig.savefig(OUT + name + ".pdf")
    plt.close(fig)


# ---- Fig 3 funnel ----
names = ["$S_0$ Contact", "$S_1$ Rapport", "$S_2$ Dating", "$S_3$ Committed", "$S_4$ Long-term"]
n = R["funnel_n"]
fig, ax = plt.subplots(figsize=(W1, 2.05))
y = np.arange(len(n))[::-1]
cols = [GREY] * 4 + [BLUE]
ax.barh(y, n, color=cols, height=0.66)
for i, (yy, v) in enumerate(zip(y, n)):
    ax.text(v + 1500, yy, f"{v:,}", va="center", fontsize=8.5, color=INK,
            fontweight="bold" if i == 4 else "normal")
    ax.text(1.255e5, yy, f"{v / n[0] * 100:.1f}%", va="center", ha="right", fontsize=8.5, color=INK)
    ax.text(1.40e5, yy, "\u2014" if i == 0 else f"{v / n[i - 1] * 100:.1f}%", va="center", ha="right",
            fontsize=8.5, color="#555555")
ax.text(1.255e5, y[0] + 0.72, "of start", ha="right", fontsize=7.5, color="#555555", style="italic")
ax.text(1.40e5, y[0] + 0.72, "of prev.", ha="right", fontsize=7.5, color="#555555", style="italic")
ax.set_yticks(y)
ax.set_yticklabels(names)
ax.set_xlim(0, 1.41e5)
ax.set_ylim(-0.6, 4.95)
ax.set_xticks([0, 25000, 50000, 75000, 100000])
ax.xaxis.set_major_formatter(matplotlib.ticker.FuncFormatter(lambda v, p: f"{int(v/1000)}k"))
ax.set_xlabel("Dyads reaching stage (of 100,000)")
ax.tick_params(axis="y", length=0)
ax.spines["left"].set_visible(False)
save(fig, "funnel")

# ---- Fig 4 cliff (half) ----
h = R["dissolve_week_hist"][:20]
weeks = np.arange(1, 21)
fig, ax = plt.subplots(figsize=(W2, 2.3))
ax.bar(weeks, h, color=[BLUE if w <= 4 else GREY for w in weeks], width=0.75)
early = sum(h[:4]) / 100000
ax.annotate(f"{early*100:.1f}% of all dyads\nend in weeks 1–4", xy=(2.5, h[1]), xytext=(7, 19000),
            fontsize=8, arrowprops=dict(arrowstyle="-", lw=0.6, color="#555555"))
ax.text(5.2, 12500, "median ending:\nweek 3", fontsize=7.5, color="#555555")
ax.annotate("", xy=(3.15, 11800), xytext=(5.1, 13000), arrowprops=dict(arrowstyle="-", lw=0.5, color="#555555"))
ax.set_xlabel("Week since first contact")
ax.set_ylabel("Dyads dissolving")
ax.set_xticks([1, 4, 8, 12, 16, 20])
ax.yaxis.set_major_formatter(matplotlib.ticker.FuncFormatter(lambda v, p: f"{int(v/1000)}k"))
ax.set_title("(a) Dissolutions by week", loc="left")
save(fig, "cliff")

# ---- Fig 7 conditional (half) ----
c = R["cond_on_stage"]
fig, ax = plt.subplots(figsize=(W2, 2.3))
xs = np.arange(4)
shades = [matplotlib.colors.to_rgba(BLUE, a) for a in (0.3, 0.53, 0.77, 1.0)]
ax.bar(xs, c, color=shades, width=0.62)
for x, v in zip(xs, c):
    ax.text(x, v + 0.02, f"{v*100:.1f}%", ha="center", fontsize=8)
for i in range(1, 4):
    ax.text(i - 0.5, -0.17, f"×{c[i]/c[i-1]:.1f}", ha="center", fontsize=7.5, color="#555555",
            transform=ax.transData)
ax.axhline(0.5, color="#555555", lw=0.6, ls="--")
ax.text(-0.35, 0.52, "coin flip", fontsize=7.5, color="#555555")
ax.set_xticks(xs)
ax.set_xticklabels(["S0", "S1", "S2", "S3"])
ax.set_ylim(0, 1)
ax.yaxis.set_major_formatter(matplotlib.ticker.PercentFormatter(1.0))
ax.set_ylabel("P(LTR | stage reached)")
ax.set_title("(b) Forecast after surviving a stage", loc="left")
save(fig, "conditional")

# ---- Fig 5 survival ----
fig, ax = plt.subplots(figsize=(W1, 2.6))
bands = [("high (A>=0.70)", "High, $A \\geq 0.70$", 1.0), ("mid (0.40-0.70)", "Mid, $0.40 \\leq A < 0.70$", 0.55),
         ("low (A<0.40)", "Low, $A < 0.40$", 0.3)]
wk = np.arange(0, 108, 4)[:27]
for key, lab, a in bands:
    s = R["surv"][key][:27]
    ltr = R["surv_ltr_by_band"][key]
    ax.plot(wk, s, color=BLUE, alpha=a, lw=1.8, marker="o", ms=2.2,
            label=f"{lab}: {ltr*100:.1f}% reach LTR")
ax.set_xlim(0, 104)
ax.set_ylim(0, 1.02)
ax.set_xticks([0, 13, 26, 39, 52, 65, 78, 91, 104])
ax.set_xlabel("Weeks since first contact")
ax.set_ylabel("Still together")
ax.yaxis.set_major_formatter(matplotlib.ticker.PercentFormatter(1.0))
ax.legend(frameon=False, loc="upper right")
ax.grid(axis="y", lw=0.4, color="#e3e3e3")
save(fig, "survival")

# ---- Fig 6 importance ----
pdrop = R["perm_drop"]
labs = [p[0] for p in pdrop][::-1]
vals = [p[1] for p in pdrop][::-1]
ceil = R["auc_orc"] - R["auc_obs"]
fig, ax = plt.subplots(figsize=(W1, 2.4))
yy = np.arange(len(vals)) + 1.4
ax.barh(yy, vals, color=[BLUE if l == "Attunement" else GREY for l in labs], height=0.6)
for y_, v in zip(yy, vals):
    ax.text(v + 0.002, y_, f"{v:.3f}", va="center", fontsize=8)
ax.barh([0], [ceil], color="none", edgecolor="#555555", hatch="////", lw=0.8, height=0.6)
ax.text(ceil + 0.002, 0, f"{ceil:.3f}  (AUC {R['auc_obs']:.3f} → {R['auc_orc']:.3f} with $u$)", va="center", fontsize=8)
ax.axhline(0.7, color="#cccccc", lw=0.6)
ax.set_yticks(list(yy) + [0])
ax.set_yticklabels(labs + ["Chemistry ceiling"])
ax.set_xlabel("Drop in test AUC when the signal is permuted")
ax.set_xlim(0, 0.24)
save(fig, "importance")

# ---- Fig 8 heatmap ----
L = R["heat_levels"]
H = np.array(R["heat"])
cmap = LinearSegmentedColormap.from_list("b", ["#f4f7fc", BLUE])
fig, ax = plt.subplots(figsize=(4.4, 3.2))
im = ax.imshow(H, origin="lower", cmap=cmap, aspect="auto", vmin=0, vmax=H.max())
for i in range(len(L)):
    for j in range(len(L)):
        v = H[i, j]
        ax.text(j, i, f"{v*100:.1f}", ha="center", va="center", fontsize=7.5,
                color="white" if v > 0.6 * H.max() else INK)
for (i, j) in [(2, 2), (4, 2), (2, 4)]:
    ax.add_patch(plt.Rectangle((j - 0.5, i - 0.5), 1, 1, fill=False, ec=INK, lw=1.2))
ax.set_xticks(range(len(L)))
ax.set_xticklabels([f"{l:.2f}" for l in L])
ax.set_yticks(range(len(L)))
ax.set_yticklabels([f"{l:.2f}" for l in L])
ax.set_xlabel("Symmetry $S$")
ax.set_ylabel("Attunement $A$")
for s in ax.spines.values():
    s.set_visible(False)
cb = fig.colorbar(im, ax=ax, fraction=0.045, pad=0.03)
cb.ax.yaxis.set_major_formatter(matplotlib.ticker.PercentFormatter(1.0))
cb.outline.set_linewidth(0.4)
cb.set_label("P(LTR)")
save(fig, "heatmap")

# ---- Fig 9 hours (half) ----
hc = np.array(R["hours_curve"])
fig, ax = plt.subplots(figsize=(W2, 2.3))
ax.plot(hc[:, 0], hc[:, 1], color=BLUE, lw=1.8, marker="o", ms=3)
ax.axvline(3, color="#555555", lw=0.6, ls="--")
ax.text(3.2, 0.012, "population\nmean", fontsize=7.5, color="#555555")
ax.annotate(f"{hc[0,1]*100:.1f}%", (hc[0, 0], hc[0, 1]), xytext=(4, -10), textcoords="offset points", fontsize=8)
ax.annotate(f"{hc[-1,1]*100:.1f}%", (hc[-1, 0], hc[-1, 1]), xytext=(-18, 6), textcoords="offset points", fontsize=8)
ax.set_ylim(0, 0.07)
ax.set_xlim(0, 10.5)
ax.yaxis.set_major_formatter(matplotlib.ticker.PercentFormatter(1.0, decimals=0))
ax.set_xlabel("Base hours per week")
ax.set_ylabel("P(LTR), mean dyad")
ax.set_title("(a) Time invested", loc="left")
ax.grid(axis="y", lw=0.4, color="#e3e3e3")
save(fig, "hours")

# ---- Fig 10 tornado (half) ----
T = R["tornado"]
order = [("A", "Attunement"), ("S", "Symmetry"), ("V", "Disclosure vel."), ("L", "Reply latency"),
         ("H", "Weekly hours"), ("online", "Met online/offline")]
base = R["baseline_mean_dyad"]
fig, ax = plt.subplots(figsize=(W2 - 0.55, 2.3))
for i, (k, lab) in enumerate(order[::-1]):
    lo, hi = T[k]
    ax.plot([lo, hi], [i, i], color=BLUE if k == "A" else GREY, lw=6, solid_capstyle="round")
    ax.text(hi + 0.007, i, f"{lo*100:.1f}–{hi*100:.1f}%", va="center", fontsize=7.5)
ax.axvline(base, color="#555555", lw=0.6, ls="--")
ax.text(base + 0.002, 5.55, f"mean {base*100:.1f}%", fontsize=7.5, color="#555555")
ax.set_yticks(range(len(order)))
ax.set_yticklabels([l for _, l in order[::-1]])
ax.set_xlim(0, 0.18)
ax.set_ylim(-0.6, 6.0)
ax.xaxis.set_major_formatter(matplotlib.ticker.PercentFormatter(1.0, decimals=0))
ax.set_xlabel("P(LTR), worse → better setting")
ax.set_title("(b) One-at-a-time sensitivity", loc="left")
save(fig, "tornado")

# ---- Fig 11 worked example (half) ----
st = R["example_steps"]
cum = np.cumprod(st)
fig, ax = plt.subplots(figsize=(W2, 2.4))
xs = np.arange(4)
ax.bar(xs, st, color=GREY, width=0.55, label="step probability")
ax.plot([-0.6] + list(xs), [1] + list(cum), color=BLUE, lw=1.8, marker="o", ms=3.5, label="running product")
for x, v in zip(xs, st):
    ax.text(x, 0.04, f"{v*100:.1f}", ha="center", fontsize=7.5)
for x, v in zip(xs, cum):
    ax.text(x + 0.12, v + 0.04, f"{v*100:.1f}%", fontsize=7.5, color=BLUE)
ax.axhline(R["example_sim"], color="#555555", lw=0.6, ls="--")
ax.text(1.6, R["example_sim"] - 0.08, f"Monte Carlo {R['example_sim']*100:.1f}%", fontsize=7.5, color="#555555")
ax.set_xticks(xs)
ax.set_xticklabels(["S0→S1", "S1→S2", "S2→S3", "S3 ≥104w"], fontsize=7.5)
ax.set_ylim(0, 1.08)
ax.yaxis.set_major_formatter(matplotlib.ticker.PercentFormatter(1.0, decimals=0))
ax.legend(frameon=False, loc="upper right", fontsize=7, bbox_to_anchor=(1.0, 1.12), ncol=2)
ax.set_title("(a) Worked example", loc="left", pad=14)
save(fig, "example")

# ---- Fig 12 calibration (half) ----
cal = np.array(R["calibration"])
fig, ax = plt.subplots(figsize=(W2, 2.4))
lo, hi = 2e-4, 0.5
ax.plot([lo, hi], [lo, hi], ls="--", color="#555555", lw=0.6)
ax.scatter(cal[:, 0], np.maximum(cal[:, 1], 2.2e-4), color=BLUE, s=16, zorder=3)
ax.set_xscale("log"); ax.set_yscale("log")
ax.set_xlim(lo, hi); ax.set_ylim(lo, hi)
fmt = matplotlib.ticker.FuncFormatter(lambda v, p: f"{v*100:g}%")
ax.xaxis.set_major_formatter(fmt); ax.yaxis.set_major_formatter(fmt)
ax.xaxis.set_minor_formatter(matplotlib.ticker.NullFormatter())
ax.yaxis.set_minor_formatter(matplotlib.ticker.NullFormatter())
ax.text(1.2e-3, 4e-4, "perfect calibration", fontsize=7.5, color="#555555", rotation=0)
ax.set_xlabel("Predicted P(LTR), decile mean")
ax.set_ylabel("Observed share")
ax.set_title(f"(b) Calibration, Brier {R['brier']:.3f}", loc="left")
save(fig, "calibration")
print("ok")
