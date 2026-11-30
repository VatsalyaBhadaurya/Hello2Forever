"""Reproduce the paper's results and figures.

    python run.py                 # results.json + a printed summary
    python run.py --figures       # also regenerate figures into outputs/figs/
    python run.py --seed 7        # a different random seed

Runs in about 10 seconds on a laptop CPU.
"""
import argparse
import json
import os

from vats import run_analysis, make_figures
from vats.config import SEED


def main():
    ap = argparse.ArgumentParser(description="Reproduce the VATS paper results.")
    ap.add_argument("--seed", type=int, default=SEED)
    ap.add_argument("--figures", action="store_true", help="also write figures")
    ap.add_argument("--out", default="outputs")
    args = ap.parse_args()

    R = run_analysis(seed=args.seed)

    os.makedirs(args.out, exist_ok=True)
    with open(os.path.join(args.out, "results.json"), "w") as fh:
        json.dump(R, fh, indent=1)

    print(f"P(long-term relationship)      {R['p_ltr'] * 100:.1f}%")
    print(f"ended within 4 weeks           {R['share_dissolved_by_week4'] * 100:.0f}%")
    cond = R["cond_on_stage"]
    print("forecast by stage              " + " -> ".join(f"{c * 100:.1f}%" for c in cond))
    hi = R["surv_ltr_by_band"]["high (A>=0.70)"]
    lo = R["surv_ltr_by_band"]["low (A<0.40)"]
    print(f"attunement gap (high vs low)   {hi / lo:.0f}x  ({hi * 100:.1f}% vs {lo * 100:.1f}%)")
    print(f"AUC observable -> oracle       {R['auc_obs']:.3f} -> {R['auc_orc']:.3f}")
    print(f"worked example product         {R['example_product'] * 100:.1f}% "
          f"(Monte Carlo {R['example_sim'] * 100:.1f}%)")

    if args.figures:
        make_figures(R, os.path.join(args.out, "figs"))
        print(f"figures written to {os.path.join(args.out, 'figs')}")

    print(f"results written to {os.path.join(args.out, 'results.json')}")


if __name__ == "__main__":
    main()
