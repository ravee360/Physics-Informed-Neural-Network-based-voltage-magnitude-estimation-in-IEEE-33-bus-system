import torch


def compute_physics_residual(V_pred, Q_tensor, B):
    V_abs = torch.abs(V_pred)
    BV = torch.matmul(B, V_abs.T).T
    residual = Q_tensor + V_abs * BV
    return residual
    