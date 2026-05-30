import { SvgLineChart } from "./SvgChart";

export default function ComparisonChart({ data }) {
  if (!data.length) {
    return null;
  }

  return (
    <section className="chart-panel large">
      <div className="panel-header">
        <div>
          <h2>PINN vs Baseline</h2>
          <p>Dual-model voltage comparison</p>
        </div>
      </div>

      <SvgLineChart
        data={data}
        series={[
          { key: "pinn", label: "PINN", color: "#2563eb" },
          { key: "baseline", label: "Baseline", color: "#dc2626" }
        ]}
      />
    </section>
  );
}
