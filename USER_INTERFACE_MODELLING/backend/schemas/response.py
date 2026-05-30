from typing import List, Dict
from pydantic import BaseModel


class OutputData(BaseModel):
    bus: List[int]
    voltages: List[float]
    metrics: Dict[str, float]
    physics_residual: List[float]
    