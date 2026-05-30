import pandapower.networks as pn
import pandapower as pp
import numpy as np
import pandas as pd

# 🔹 Load IEEE 33-bus system
net = pn.case33bw()

# 🔹 Base power (important for per-unit conversion)
S_base = 1000  # kVA (pandapower uses kW/kVAr internally)

# 🔹 Number of samples you want
num_samples = 2000

# 🔹 Store dataset
X_data = []
Y_data = []

# 🔹 Original load values (to scale around them)
base_p = net.load.p_mw.values.copy()
base_q = net.load.q_mvar.values.copy()

for i in range(num_samples):

    # 🔹 Random scaling factor (simulate different loading conditions)
    scale = np.random.uniform(0.5, 1.5)

    # Apply variation
    net.load.p_mw = base_p * scale
    net.load.q_mvar = base_q * scale

    # 🔹 Run power flow
    pp.runpp(net)

    # 🔹 Extract P, Q (in MW → convert to per-unit)
    P = net.load.p_mw.values
    Q = net.load.q_mvar.values

    # Convert to per-unit
    P_pu = P / (S_base / 1000)   # MW base
    Q_pu = Q / (S_base / 1000)

    # 🔹 Pad to 33 buses (load buses < 33)
    P_full = np.zeros(33)
    Q_full = np.zeros(33)

    load_buses = net.load.bus.values

    for idx, bus in enumerate(load_buses):
        P_full[bus] = P_pu[idx]
        Q_full[bus] = Q_pu[idx]

    # 🔹 Voltage magnitudes
    V = net.res_bus.vm_pu.values

    # 🔹 Store
    X_data.append(np.concatenate([P_full, Q_full]))
    Y_data.append(V)

# 🔹 Convert to DataFrame
X_data = np.array(X_data)
Y_data = np.array(Y_data)

df_X = pd.DataFrame(X_data)
df_Y = pd.DataFrame(Y_data)

# 🔹 Save dataset
df_X.to_csv("PQ_dataset.csv", index=False)
df_Y.to_csv("V_dataset.csv", index=False)

print("✅ Dataset generated successfully!")
print("Shape X:", X_data.shape)
print("Shape Y:", Y_data.shape)