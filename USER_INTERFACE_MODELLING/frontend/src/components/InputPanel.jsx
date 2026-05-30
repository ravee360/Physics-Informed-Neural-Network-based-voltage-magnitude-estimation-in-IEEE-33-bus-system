import { BUS_COUNT } from "../data/demoValues";

function parseNumber(value) {
  if (value === "") {
    return NaN;
  }
  return Number(value);
}

export default function InputPanel({
  pValues,
  qValues,
  setPValues,
  setQValues,
  onReset,
  onPredict,
  onCompare,
  onDemo,
  predictedVoltages,
  loading,
  error
}) {
  const updateValue = (setter, index, value) => {
    setter((current) => current.map((item, itemIndex) => (itemIndex === index ? value : item)));
  };

  const invalidCount = [...pValues, ...qValues].filter((value) => !Number.isFinite(parseNumber(value))).length;

  return (
    <section className="input-panel">
      <div className="panel-header">
        <div>
          <h2>Bus Loading</h2>
          <p>Active and reactive power in p.u.</p>
        </div>
        <span className={invalidCount ? "badge danger" : "badge ok"}>
          {invalidCount ? `${invalidCount} invalid` : "66 valid"}
        </span>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="table-shell">
        <table className="input-table">
          <thead>
            <tr>
              <th>Bus</th>
              <th>P</th>
              <th>Q</th>
              <th>V</th>
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: BUS_COUNT }, (_, index) => (
              <tr key={index + 1}>
                <td>{index + 1}</td>
                <td>
                  <input
                    aria-label={`P value for bus ${index + 1}`}
                    inputMode="decimal"
                    value={pValues[index]}
                    onChange={(event) => updateValue(setPValues, index, event.target.value)}
                  />
                </td>
                <td>
                  <input
                    aria-label={`Q value for bus ${index + 1}`}
                    inputMode="decimal"
                    value={qValues[index]}
                    onChange={(event) => updateValue(setQValues, index, event.target.value)}
                  />
                </td>
                <td className="voltage-cell">
                  {Number.isFinite(Number(predictedVoltages?.[index]))
                    ? Number(predictedVoltages[index]).toFixed(5)
                    : "-"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="button-row">
        <button className="primary-button" onClick={onPredict} disabled={loading}>
          {loading ? "Predicting..." : "Predict Voltage"}
        </button>
        <button className="secondary-button" onClick={onCompare} disabled={loading}>
          Compare Models
        </button>
      </div>

      <div className="button-row compact">
        <button
          className="ghost-button"
          onClick={onDemo}
          disabled={loading}
        >
          Demo Values
        </button>
        <button
          className="ghost-button"
          onClick={onReset}
          disabled={loading}
        >
          Reset
        </button>
      </div>
    </section>
  );
}
