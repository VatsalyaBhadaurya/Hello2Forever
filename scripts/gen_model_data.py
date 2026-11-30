"""Generate exact model data for the website from the paper's simulator.

Runs paper/overleaf_src/vats_sim.py unchanged except for the output path,
writing the results JSON the /model page imports. Reproducible: same seed (2026).

    python scripts/gen_model_data.py
"""
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[1]
SIM = ROOT / "paper" / "overleaf_src" / "vats_sim.py"
OUT = ROOT / "src" / "data" / "model-data.json"

OUT.parent.mkdir(parents=True, exist_ok=True)
src = SIM.read_text(encoding="utf-8")
src = src.replace("/home/claude/results.json", OUT.as_posix())
exec(compile(src, str(SIM), "exec"), {"__name__": "__main__"})
print("\nwrote", OUT)
