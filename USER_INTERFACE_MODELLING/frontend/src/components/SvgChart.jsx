const WIDTH = 760;
const HEIGHT = 280;
const LEFT = 52;
const RIGHT = 18;
const TOP = 18;
const BOTTOM = 36;

function finiteValues(data, key) {
  return data.map((row) => Number(row[key])).filter(Number.isFinite);
}

function getDomain(values) {
  if (!values.length) {
    return [0, 1];
  }

  let min = Math.min(...values);
  let max = Math.max(...values);

  if (min === max) {
    const pad = Math.max(Math.abs(min) * 0.05, 0.01);
    min -= pad;
    max += pad;
  } else {
    const pad = (max - min) * 0.12;
    min -= pad;
    max += pad;
  }

  return [min, max];
}

function makeScales(data, keys) {
  const allValues = keys.flatMap((key) => finiteValues(data, key));
  const [minY, maxY] = getDomain(allValues);
  const plotWidth = WIDTH - LEFT - RIGHT;
  const plotHeight = HEIGHT - TOP - BOTTOM;

  const x = (index) => LEFT + (plotWidth * index) / Math.max(data.length - 1, 1);
  const y = (value) => TOP + ((maxY - value) / (maxY - minY)) * plotHeight;

  return { x, y, minY, maxY, plotHeight };
}

function linePath(data, key, x, y) {
  return data
    .map((row, index) => {
      const value = Number(row[key]);
      if (!Number.isFinite(value)) {
        return null;
      }
      return `${index === 0 ? "M" : "L"} ${x(index).toFixed(2)} ${y(value).toFixed(2)}`;
    })
    .filter(Boolean)
    .join(" ");
}

function Axis({ minY, maxY }) {
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((ratio) => {
    const value = maxY - (maxY - minY) * ratio;
    const y = TOP + ratio * (HEIGHT - TOP - BOTTOM);
    return { value, y };
  });

  return (
    <>
      <line x1={LEFT} y1={TOP} x2={LEFT} y2={HEIGHT - BOTTOM} className="chart-axis" />
      <line x1={LEFT} y1={HEIGHT - BOTTOM} x2={WIDTH - RIGHT} y2={HEIGHT - BOTTOM} className="chart-axis" />
      {ticks.map((tick) => (
        <g key={tick.y}>
          <line x1={LEFT} y1={tick.y} x2={WIDTH - RIGHT} y2={tick.y} className="chart-grid-line" />
          <text x={LEFT - 8} y={tick.y + 4} textAnchor="end" className="chart-tick">
            {tick.value.toFixed(3)}
          </text>
        </g>
      ))}
      {[1, 8, 16, 24, 33].map((bus) => (
        <text
          key={bus}
          x={LEFT + ((WIDTH - LEFT - RIGHT) * (bus - 1)) / 32}
          y={HEIGHT - 12}
          textAnchor="middle"
          className="chart-tick"
        >
          {bus}
        </text>
      ))}
    </>
  );
}

export function SvgLineChart({ data, series }) {
  if (!data.length) {
    return <div className="chart-empty">Run prediction to render chart data.</div>;
  }

  const keys = series.map((item) => item.key);
  const { x, y, minY, maxY } = makeScales(data, keys);

  return (
    <svg className="svg-chart" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img">
      <Axis minY={minY} maxY={maxY} />
      {series.map((item) => (
        <path
          key={item.key}
          d={linePath(data, item.key, x, y)}
          fill="none"
          stroke={item.color}
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
      {series.map((item, index) => (
        <g key={item.key} transform={`translate(${WIDTH - RIGHT - 150}, ${TOP + index * 22})`}>
          <line x1="0" y1="8" x2="28" y2="8" stroke={item.color} strokeWidth="3" />
          <text x="36" y="12" className="chart-legend">
            {item.label}
          </text>
        </g>
      ))}
    </svg>
  );
}

export function SvgBarChart({ data, valueKey }) {
  if (!data.length) {
    return <div className="chart-empty">Run prediction to render chart data.</div>;
  }

  const { x, y, minY, maxY } = makeScales(data, [valueKey]);
  const zeroY = y(Math.max(Math.min(0, maxY), minY));
  const barWidth = Math.max((WIDTH - LEFT - RIGHT) / data.length - 3, 3);

  return (
    <svg className="svg-chart compact" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img">
      <Axis minY={minY} maxY={maxY} />
      {data.map((row, index) => {
        const value = Number(row[valueKey]);
        const valueY = y(value);
        const top = Math.min(valueY, zeroY);
        const height = Math.max(Math.abs(zeroY - valueY), 1);
        return (
          <rect
            key={row.bus}
            x={x(index) - barWidth / 2}
            y={top}
            width={barWidth}
            height={height}
            rx="2"
            fill="#0f766e"
          />
        );
      })}
    </svg>
  );
}
