export function toChartRows(bus = [], voltages = [], residual = []) {
  return bus.map((busNumber, index) => ({
    bus: busNumber,
    voltage: Number(voltages[index]),
    residual: Number(residual[index] ?? 0)
  }));
}

export function toComparisonRows(bus = [], pinn = [], baseline = [], residual = []) {
  return bus.map((busNumber, index) => ({
    bus: busNumber,
    pinn: Number(pinn[index]),
    baseline: Number(baseline[index]),
    residual: Number(residual[index] ?? 0)
  }));
}

export function residualVectorFromResponse(data) {
  if (Array.isArray(data?.physics_residual_vector)) {
    return data.physics_residual_vector;
  }

  if (Array.isArray(data?.physics_residual)) {
    return data.physics_residual;
  }

  return [];
}

export function residualScoreFromResponse(data) {
  if (typeof data?.physics_residual === "number") {
    return data.physics_residual;
  }

  const residual = residualVectorFromResponse(data);
  if (!residual.length) {
    return null;
  }

  const total = residual.reduce((sum, value) => sum + Math.abs(Number(value)), 0);
  return total / residual.length;
}
