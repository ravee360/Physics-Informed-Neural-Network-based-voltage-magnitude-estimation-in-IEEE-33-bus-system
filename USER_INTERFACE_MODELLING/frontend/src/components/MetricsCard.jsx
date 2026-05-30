export default function MetricsCard({ metrics, residualScore }) {
  const minVoltage = metrics?.min ?? metrics?.pinn_min;
  const maxVoltage = metrics?.max ?? metrics?.pinn_max;
  const meanVoltage = metrics?.mean ?? metrics?.pinn_mean;

  return (
    <section className="metrics-grid">
      <Metric label="Min Voltage" value={minVoltage} />
      <Metric label="Max Voltage" value={maxVoltage} />
      <Metric label="Mean Voltage" value={meanVoltage} />
      <Metric label="Mean Residual" value={residualScore} />
    </section>
  );
}

function Metric({ label, value }) {
  return (
    <div className="metric">
      <span>{label}</span>
      <strong>{Number.isFinite(value) ? Number(value).toFixed(5) : "-"}</strong>
    </div>
  );
}
