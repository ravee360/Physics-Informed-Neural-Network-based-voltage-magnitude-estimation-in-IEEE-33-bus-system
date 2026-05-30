# Physics-Informed Neural Network for Voltage Estimation in IEEE-33 Bus Distribution System

## Project Overview

This repository implements a **Physics-Informed Neural Network (PINN)** for estimating **voltage magnitudes** in the **IEEE-33 bus radial distribution network**. The goal is to predict the voltage profile at all 33 buses from active power (P) and reactive power (Q) injections.

The project compares a purely data-driven baseline neural network with a physics-informed model and exposes the trained model through a web-based user interface.

---

## Repository Structure

```text
PROJECT_ROOT/
├── DATASET_GENERATION/
│   ├── 1-PINN._from_scratch.ipynb
│   ├── 2-modeling.ipynb
│   ├── 3-model_v1.ipynb
│   ├── 4-standard_y_bus.ipynb
│   ├── final_file.py
│   ├── orig_z_1_yr.csv
│   ├── PQ_dataset.csv
│   ├── V_dataset.csv
│   ├── Ybus_B_imag_ieee33.csv
│   ├── Ybus_G_real_ieee33.csv
│   └── readme.md
├── NEURAL_NETWORK_MODELLING/
│   └── group1_final_year_project_2026.ipynb
├── USER_INTERFACE_MODELLING/
│   ├── backend/
│   │   ├── app.py
│   │   ├── core/
│   │   │   ├── config.py
│   │   │   └── loader.py
│   │   ├── data/
│   │   │   └── Ybus_B_imag_ieee33.csv
│   │   ├── model/
│   │   │   ├── baseline_mlp_model.pth
│   │   │   ├── pinn_q_model.pth
│   │   │   └── model_def.py
│   │   ├── requirements.txt
│   │   ├── routes/
│   │   │   ├── compare.py
│   │   │   └── predict.py
│   │   ├── schemas/
│   │   │   └── request.py
│   │   └── utils/
│   │       ├── physics.py
│   │       ├── preprocessing.py
│   │       └── validation.py
│   └── frontend/
│       ├── package.json
│       ├── public/
│       │   └── PQ_dataset.csv
│       └── src/
│           ├── App.jsx
│           ├── api.js
│           ├── components/
│           ├── data/
│           └── utils/
└── README.md
```

---

## Folder Details

### 1. DATASET_GENERATION/

This folder contains dataset creation notebooks, supporting CSV files, and the full Y-bus matrix data used to build the training dataset.

Key files:

- `1-PINN._from_scratch.ipynb` — initial PINN exploration and dataset generation workflow.
- `2-modeling.ipynb` — model building and training experiments.
- `3-model_v1.ipynb` — improved model versions or architecture experiments.
- `4-standard_y_bus.ipynb` — Y-bus extraction and power system matrix preparation.
- `final_file.py` — Python script for generating and saving the final dataset.
- `PQ_dataset.csv` — input dataset with P/Q scenarios used by the frontend demo.
- `V_dataset.csv` — voltage magnitude dataset.
- `Ybus_B_imag_ieee33.csv` — imaginary part of the IEEE-33 Y-bus matrix.
- `Ybus_G_real_ieee33.csv` — real part of the IEEE-33 Y-bus matrix.
- `orig_z_1_yr.csv` — original impedance or line data used during dataset generation.

### 2. NEURAL_NETWORK_MODELLING/

This folder contains the main Jupyter notebook for the neural network modeling and performance analysis.

- `group1_final_year_project_2026.ipynb` — model training, evaluation, plots, and comparisons between baseline and PINN approaches.

### 3. USER_INTERFACE_MODELLING/

This folder contains the production-ready web application for inference and model comparison.

#### Backend

- `app.py` — FastAPI server that loads trained models, scaler, and B-matrix at startup.
- `core/loader.py` — helper functions to load the scaler and B matrix.
- `model/model_def.py` — PyTorch model definition for the voltage estimation network.
- `routes/predict.py` — `/predict` endpoint for single-model inference.
- `routes/compare.py` — `/compare` endpoint for comparing PINN and baseline outputs.
- `schemas/request.py` — request validation for 33-element P and Q vectors.
- `utils/preprocessing.py` — concatenates and scales input vectors.
- `utils/physics.py` — computes the physics residual using the B matrix.
- `utils/validation.py` — validates input length and numeric values.
- `requirements.txt` — backend dependencies.

#### Frontend

- `package.json` — React + Vite application dependencies and scripts.
- `src/App.jsx` — front-end application logic, prediction and comparison flow.
- `src/api.js` — Axios instance for API calls.
- `src/components/` — UI components for input, charts, and metrics.
- `src/data/demoValues.js` — default P and Q input values for the UI.
- `src/data/pqDataset.js` — loads sample P/Q scenarios from CSV for demo mode.
- `src/utils/results.js` — transforms API responses into chart data.

---

## Model Summary

The backend uses a shared architecture for both the baseline and PINN models:

- Input dimension: `66` (33 P + 33 Q)
- Hidden layers: `256 → 256 → 128 → 64`
- Output dimension: `33` (voltage magnitudes)
- Activation: `ReLU`

Trained model artifacts:

- `USER_INTERFACE_MODELLING/backend/model/baseline_mlp_model.pth`
- `USER_INTERFACE_MODELLING/backend/model/pinn_q_model.pth`

---

## Backend API

### POST `/predict`

Accepts a JSON body with:

```json
{
  "P": [p1, p2, ..., p33],
  "Q": [q1, q2, ..., q33]
}
```

Returns:

- `bus` — list of bus numbers `1..33`
- `voltages` — predicted voltage magnitudes
- `min_voltage`, `max_voltage`, `mean` — summary metrics
- `physics_residual` — average absolute residual when enabled
- `physics_residual_vector` — vector of physics residuals

Query parameter:

- `include_physics_residual` (default `true`)

### POST `/compare`

Returns both PINN and baseline predictions for the same input, plus comparison metrics and optional physics residuals.

---

## Frontend Application

The frontend provides:

- editable P and Q input vectors for 33 buses
- prediction using the PINN model
- side-by-side comparison with the baseline model
- voltage profile chart
- residual chart
- random demo scenario loading from `PQ_dataset.csv`

The frontend is configured to use `VITE_API_BASE_URL` if provided, otherwise it defaults to the same host.

---

## Setup and Run

### Backend

1. Open a terminal in `USER_INTERFACE_MODELLING/backend`
2. Install dependencies:

```bash
pip install -r requirements.txt
```

3. Run the server:

```bash
python app.py
```

or

```bash
uvicorn app:app --reload --host 0.0.0.0 --port 8000
```

The API will be available at `http://localhost:8000`.

### Frontend

1. Open a terminal in `USER_INTERFACE_MODELLING/frontend`
2. Install dependencies:

```bash
npm install
```

3. Start the app:

```bash
npm run dev
```

4. Open the URL shown by Vite (usually `http://localhost:5173`).

If the backend is running on a different host, set:

```bash
export VITE_API_BASE_URL=http://localhost:8000
```

---

## Dataset and Training Data

The project contains both raw and processed power system data:

- `DATASET_GENERATION/PQ_dataset.csv` — sample scenarios used by the UI.
- `DATASET_GENERATION/V_dataset.csv` — voltage magnitude training targets.
- `DATASET_GENERATION/Ybus_B_imag_ieee33.csv` — susceptance matrix used in physics residuals.
- `USER_INTERFACE_MODELLING/backend/data/Ybus_B_imag_ieee33.csv` — copied B matrix used by the backend.

---

## Notes

- The root README has been updated to reflect the current folder layout and actual file names.
- `USER_INTERFACE_MODELLING/backend/README.md` exists but is currently empty.
- Use the notebooks in `DATASET_GENERATION/` and `NEURAL_NETWORK_MODELLING/` for experiment reproduction and training details.

---

## Author

Ravikant Prajapati
Bachelor of Technology (Electrical Engineering)
Institute of Engineering and Technology (IET), Lucknow
