import torch
import joblib
import pandas as pd

from model.model_def import VoltageMLP


# Load model
def load_model(model_path: str):
    model = VoltageMLP()
    model.load_state_dict(torch.load(model_path, map_location="cpu"))
    model.eval()
    return model


# Load scalers
def load_scaler(path: str):
    return joblib.load(path)


# Load B matrix (CSV format)
def load_B_matrix(csv_path: str):
    B_df = pd.read_csv(csv_path)
    B = torch.tensor(B_df.values, dtype=torch.float32)
    return B
    
