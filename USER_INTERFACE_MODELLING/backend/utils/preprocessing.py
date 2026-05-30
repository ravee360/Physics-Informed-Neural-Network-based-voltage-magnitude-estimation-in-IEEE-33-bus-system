import numpy as np


def prepare_input(P, Q):
    PQ = np.concatenate([P, Q]).reshape(1, -1)
    return PQ


def scale_input(PQ, scaler):
    return scaler.transform(PQ)

