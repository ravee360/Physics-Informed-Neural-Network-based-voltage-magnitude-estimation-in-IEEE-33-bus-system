import { SvgLineChart } from "./SvgChart";

export default function VoltageChart({ data }) {
  return (
    <section className="chart-panel large">
      <div className="panel-header">
        <div>
          <h2>Voltage Profile</h2>
          <p>Bus voltage magnitudes in p.u.</p>
        </div>
      </div>

      <SvgLineChart data={data} series={[{ key: "voltage", label: "PINN", color: "#2563eb" }]} />
    </section>
  );
}
