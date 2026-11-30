"""The stage-product estimator must reproduce the paper's worked example."""
from vats import stage_product


def test_worked_example():
    # Aarav & Meera: attunement 0.80, symmetry 0.70, velocity 0.55,
    # reply within an hour, met offline, average chemistry.
    sig = dict(A=0.80, S=0.70, V=0.55, L=1.0, online=False, u=0.0)
    out = stage_product(sig)

    expected_steps = [0.6921, 0.8919, 0.9097, 0.8447]
    for got, exp in zip(out["steps"], expected_steps):
        assert abs(got - exp) < 1e-3, (got, exp)

    assert abs(out["product"] - 0.4743) < 1e-3, out["product"]


def test_attunement_monotonic():
    base = dict(A=0.5, S=0.5, V=0.4, L=2.0, online=False, u=0.0)
    low = stage_product({**base, "A": 0.3})["product"]
    high = stage_product({**base, "A": 0.8})["product"]
    assert high > low
