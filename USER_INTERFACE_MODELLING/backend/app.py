from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
import torch

from core.loader import load_scaler, load_B_matrix
from model.model_def import VoltageMLP
from routes.predict import register_predict_route
from routes.compare import register_compare_route


# 🔹 Initialize app
app = FastAPI(title="PINN Voltage Estimation API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# 🔹 Load everything ONCE at startup
print("Loading models and data...")


# 🔹 Load PINN model
pinn_model = VoltageMLP()
pinn_model.load_state_dict(
    torch.load("model/pinn_q_model.pth", map_location="cpu")
)
pinn_model.eval()


# 🔹 Load Baseline model
baseline_model = VoltageMLP()
baseline_model.load_state_dict(
    torch.load("model/baseline_mlp_model.pth", map_location="cpu")
)
baseline_model.eval()


# 🔹 Load scalers
X_scaler = load_scaler("data/X_scaler_33bus.pkl")


# 🔹 Load B matrix (CSV)
B = load_B_matrix("data/Ybus_B_imag_ieee33.csv")


print("All components loaded successfully!")


# 🔹 Register routes
register_predict_route(app, pinn_model, X_scaler, B)
register_compare_route(app, pinn_model, baseline_model, X_scaler, B)


# 🔹 Root route
@app.get("/")
def root():
    return {
        "message": "PINN Voltage Estimation API is running",
        "status": "OK"
    }


# 🔹 Health check route
@app.get("/health")
def health():
    return {
        "status": "healthy",
        "model_loaded": True,
        "baseline_loaded": True,
        "scaler_loaded": True,
        "B_matrix_loaded": True
    }


# 🔹 Run server
if __name__ == "__main__":
    uvicorn.run(
        "app:app",
        host="0.0.0.0",
        port=8000,
        reload=True
    )
