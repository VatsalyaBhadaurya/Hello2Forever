"""Calibration constants for the VATS model.

Every value here is a calibration choice that reproduces the ordering of
effects reported in relationship science, not an estimate from data. See the
paper, Section "The VATS Model".
"""
import numpy as np

# cohort / horizon
N = 100_000
HORIZON = 260          # weeks (5 years)
LTR_WEEKS = 104        # weeks in S3 that define a long-term relationship
SEED = 2026

# stage intercepts (log-odds). A constant -0.6 is applied to the advance
# hazard in the simulator, so these advance intercepts read as (-4.0, -5.5, -5.7)
# once folded in, matching the paper's Eq. (7).
ALPHA = np.array([-3.4, -4.9, -5.1])          # advance S0->S1, S1->S2, S2->S3
DELTA = np.array([-1.3, -2.7, -3.3, -5.2])    # dissolve from S0..S3

# hour gate: thresholds, widths, lifts, and per-stage hour scaling
THETA = np.array([5.0, 50.0, 90.0])
TAU = np.array([3.0, 15.0, 30.0])
GAMMA = np.array([0.8, 2.2, 2.0])
HOUR_MULT = np.array([0.5, 1.0, 2.2, 3.5])

# signal coefficients (per standard deviation) on each hazard
B_ADV = dict(A=0.55, S=0.40, V=0.45, L=-0.20, online=-0.10, u=1.0)
B_DIS = dict(A=-0.55, S=-0.30, V=-0.15, L=0.25, online=0.15, u=-0.6)

# standardisation (population mean/sd of each signal)
MU = dict(V=0.4, A=3 / 5.5, S=4 / 7)
SD = dict(
    V=np.sqrt(2 * 3 / (25 * 6)),
    A=np.sqrt(3 * 2.5 / (5.5 ** 2 * 6.5)),
    S=np.sqrt(12 / (49 * 8)),
)
LOGL_MU, LOGL_SD = np.log(2.0), 1.0
