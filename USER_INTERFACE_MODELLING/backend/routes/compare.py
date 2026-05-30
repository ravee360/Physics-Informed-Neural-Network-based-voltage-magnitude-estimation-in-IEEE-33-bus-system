from fastapi import APIRouter, HTTPException, Query
import torch
import numpy as np

from schemas.request import InputData
from utils.validation import validate_input
from utils.preprocessing import prepare_input, scale_input
from utils.physics import compute_physics_residual


router = APIRouter()


def register_compare_route(app, pinn_model, baseline_model, X_scaler, B):

    @app.post("/compare")
    def compare(data: InputData, include_physics_residual: bool = Query(True)):
        try:
            P = data.P
            Q = data.Q

            validate_input(P, Q)

            PQ = prepare_input(P, Q)
            PQ_scaled = scale_input(PQ, X_scaler)
            PQ_tensor = torch.tensor(PQ_scaled, dtype=torch.float32)

            with torch.no_grad():
                V_pinn_tensor = pinn_model(PQ_tensor)
                V_base_tensor = baseline_model(PQ_tensor)

            V_pinn = V_pinn_tensor.numpy().reshape(1, -1)
            V_base = V_base_tensor.numpy().reshape(1, -1)

            pinn_voltages = V_pinn.flatten().tolist()
            base_voltages = V_base.flatten().tolist()

            metrics = {
                "pinn_mean": float(np.mean(pinn_voltages)),
                "baseline_mean": float(np.mean(base_voltages)),
                "pinn_min": float(np.min(pinn_voltages)),
                "baseline_min": float(np.min(base_voltages)),
                "pinn_max": float(np.max(pinn_voltages)),
                "baseline_max": float(np.max(base_voltages)),
            }

            response = {
                "bus": list(range(1, 34)),
                "pinn_voltages": pinn_voltages,
                "baseline_voltages": base_voltages,
                "metrics": metrics,
            }

            if include_physics_residual:
                V_tensor = torch.tensor(V_pinn, dtype=torch.float32)
                Q_tensor = torch.tensor(np.array(Q).reshape(1, -1), dtype=torch.float32)
                residual = compute_physics_residual(V_tensor, Q_tensor, B)
                residual_vector = residual.numpy().flatten().tolist()
                response["physics_residual"] = float(np.mean(np.abs(residual_vector)))
                response["physics_residual_vector"] = residual_vector

            return response

        except ValueError as e:
            raise HTTPException(status_code=422, detail=str(e))
        except Exception as e:
            raise HTTPException(status_code=500, detail=str(e))
