import math


def validate_input(P, Q):
    if len(P) != 33 or len(Q) != 33:
        raise ValueError("Expected 33 values for P and Q")

    for val in P + Q:
        if not isinstance(val, (int, float)) or not math.isfinite(val):
            raise ValueError("All inputs must be finite numeric values")

    if len(P) + len(Q) != 66:
        raise ValueError("Combined input vector must contain 66 values")
