import math
from typing import List

from pydantic import BaseModel, ConfigDict, field_validator


class InputData(BaseModel):
    model_config = ConfigDict(extra="forbid")

    P: List[float]
    Q: List[float]

    @field_validator("P", "Q")
    @classmethod
    def validate_power_vector(cls, values: List[float], info):
        if len(values) != 33:
            raise ValueError(f"{info.field_name} must contain exactly 33 values")

        if not all(math.isfinite(value) for value in values):
            raise ValueError(f"{info.field_name} must contain only finite numeric values")

        return values
