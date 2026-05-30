import { useMemo, useState } from "react";
import { api } from "./api";
import InputPanel from "./components/InputPanel";
import MetricsCard from "./components/MetricsCard";
import VoltageChart from "./components/VoltageChart";
import ResidualChart from "./components/ResidualChart";
import ComparisonChart from "./components/ComparisonChart";
import { BUS_COUNT, demoP, demoQ } from "./data/demoValues";
import { getRandomPQScenario } from "./data/pqDataset";
import {
  residualScoreFromResponse,
  residualVectorFromResponse,
  toChartRows,
  toComparisonRows
} from "./utils/results";

function parseVector(values) {
  return values.map((value) => Number(value));
}

function validateVector(name, values) {
  if (values.length !== BUS_COUNT) {
    throw new Error(`${name} must contain exactly ${BUS_COUNT} values.`);
  }

  const invalidIndex = values.findIndex((value) => !Number.isFinite(Number(value)));
  if (invalidIndex >= 0) {
    throw new Error(`${name}${invalidIndex + 1} must be numeric.`);
  }
}

export default function App() {
  const [pValues, setPValues] = useState(demoP.map(String));
  const [qValues, setQValues] = useState(demoQ.map(String));
  const [prediction, setPrediction] = useState(null);
  const [comparison, setComparison] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const requestBody = () => {
    validateVector("P", pValues);
    validateVector("Q", qValues);
    return {
      P: parseVector(pValues),
      Q: parseVector(qValues)
    };
  };

  const predict = async () => {
    setLoading(true);
    setError("");
    setComparison(null);

    try {
      const response = await api.post("/predict", requestBody());
      setPrediction(response.data);
    } catch (err) {
      setError(err.response?.data?.detail || err.message || "Backend error. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const compare = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.post("/compare", requestBody());
      const data = response.data;
      const residualVector = residualVectorFromResponse(data);
      const predictionLike = {
        bus: data.bus,
        voltages: data.pinn_voltages,
        metrics: {
          min: data.metrics?.pinn_min,
          max: data.metrics?.pinn_max,
          mean: data.metrics?.pinn_mean
        },
        physics_residual: data.physics_residual,
        physics_residual_vector: residualVector
      };

      setComparison(data);
      setPrediction(predictionLike);
    } catch (err) {
      setError(err.response?.data?.detail || err.message || "Backend error. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const loadRandomDemo = async () => {
    try {
      const scenario = await getRandomPQScenario();
      setPValues(scenario.P.map(String));
      setQValues(scenario.Q.map(String));
      setPrediction(null);
      setComparison(null);
      setError("");
    } catch (err) {
      setError(err.message || "Could not load a demo scenario.");
    }
  };

  const resetToDefault = async () => {
    setPValues(demoP.map(String));
    setQValues(demoQ.map(String));
    setPrediction(null);
    setComparison(null);
    setError("");
  };

  const residualVector = useMemo(() => residualVectorFromResponse(prediction), [prediction]);
  const chartRows = useMemo(
    () => toChartRows(prediction?.bus || [], prediction?.voltages || [], residualVector),
    [prediction, residualVector]
  );
  const comparisonRows = useMemo(
    () =>
      toComparisonRows(
        comparison?.bus || [],
        comparison?.pinn_voltages || [],
        comparison?.baseline_voltages || [],
        residualVectorFromResponse(comparison)
      ),
    [comparison]
  );
  const residualScore = useMemo(() => residualScoreFromResponse(prediction), [prediction]);

  return (
    <main className="app-shell">
      <header className="app-header">
        <div>
          <h1>PINN Voltage Estimation</h1>
          <p>IEEE 33-bus voltage profile analysis with physics residual monitoring.</p>
        </div>
        <div className="api-pill">FastAPI / React</div>
      </header>

      <div className="dashboard-grid">
        <InputPanel
          pValues={pValues}
          qValues={qValues}
          setPValues={setPValues}
          setQValues={setQValues}
          onReset={resetToDefault}
          onPredict={predict}
          onCompare={compare}
          onDemo={loadRandomDemo}
          predictedVoltages={prediction?.voltages || []}
          loading={loading}
          error={error}
        />

        <section className="results-panel">
          {prediction ? (
            <>
              <MetricsCard metrics={prediction.metrics || {}} residualScore={residualScore} />
              <VoltageChart data={chartRows} />
              <ResidualChart data={chartRows} />
              <ComparisonChart data={comparisonRows} />
            </>
          ) : (
            <div className="welcome-panel">
              <h2>Ready for inference</h2>
              <p>Review the demo bus loading values, then run a prediction or compare the PINN against the baseline model.</p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
