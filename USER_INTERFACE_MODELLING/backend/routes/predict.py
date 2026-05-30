from fastapi import APIRouter, HTTPException, Query
import torch
import numpy as np

from schemas.request import InputData
from utils.validation import validate_input
from utils.preprocessing import prepare_input, scale_input
from utils.physics import compute_physics_residual

router = APIRouter()


def register_predict_route(app, model, X_scaler, B):

    @app.post("/predict")
    def predict(data: InputData, include_physics_residual: bool = Query(True)):
        try:
            P = data.P
            Q = data.Q

            validate_input(P, Q)

            PQ = prepare_input(P, Q)
            PQ_scaled = scale_input(PQ, X_scaler)
            PQ_tensor = torch.tensor(PQ_scaled, dtype=torch.float32)

            with torch.no_grad():
                V_pred_tensor = model(PQ_tensor)

            V_pred = V_pred_tensor.numpy().reshape(1, -1)

            voltages = V_pred.flatten().tolist()
            min_voltage = float(np.min(voltages))
            max_voltage = float(np.max(voltages))

            metrics = {
                "min": min_voltage,
                "max": max_voltage,
                "mean": float(np.mean(voltages))
            }

            response = {
                "bus": list(range(1, 34)),
                "voltages": voltages,
                "min_voltage": min_voltage,
                "max_voltage": max_voltage,
                "metrics": metrics,
            }

            if include_physics_residual:
                V_tensor = torch.tensor(V_pred, dtype=torch.float32)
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
