import { SvgBarChart } from "./SvgChart";

export default function ResidualChart({ data }) {
  return (
    <section className="chart-panel">
      <div className="panel-header">
        <div>
          <h2>Physics Residual</h2>
          <p>Reactive-power consistency by bus</p>
        </div>
      </div>

      <SvgBarChart data={data} valueKey="residual" />
    </section>
  );
}
