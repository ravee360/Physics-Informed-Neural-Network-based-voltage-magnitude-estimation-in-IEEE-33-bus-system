import torch
import torch.nn as nn


class VoltageMLP(nn.Module):
    def __init__(self):
        super(VoltageMLP, self).__init__()
        self.network = nn.Sequential(
            nn.Linear(66, 256),
            nn.ReLU(),
            nn.Linear(256, 256),
            nn.ReLU(),
            nn.Linear(256, 128),
            nn.ReLU(),
            nn.Linear(128, 64),
            nn.ReLU(),
            nn.Linear(64, 33)
        )

    def forward(self, x):
        return self.network(x)


VoltageModel = VoltageMLP
