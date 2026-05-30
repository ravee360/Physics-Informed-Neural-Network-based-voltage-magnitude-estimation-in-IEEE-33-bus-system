import { BUS_COUNT } from "./demoValues";

function parseRows(csvText) {
  return csvText
    .trim()
    .split(/\r?\n/)
    .slice(1)
    .map((line) => line.split(",").map((value) => Number(value.trim())))
    .filter((row) => row.length >= BUS_COUNT * 2 && row.every(Number.isFinite));
}

let cachedRows = null;

async function loadRows() {
  if (cachedRows) {
    return cachedRows;
  }

  const response = await fetch("/PQ_dataset.csv");
  if (!response.ok) {
    throw new Error("Could not load PQ_dataset.csv.");
  }

  cachedRows = parseRows(await response.text());
  return cachedRows;
}

export async function getRandomPQScenario() {
  const pqRows = await loadRows();

  if (!pqRows.length) {
    throw new Error("PQ dataset does not contain any valid scenarios.");
  }

  const row = pqRows[Math.floor(Math.random() * pqRows.length)];

  return {
    P: row.slice(0, BUS_COUNT),
    Q: row.slice(BUS_COUNT, BUS_COUNT * 2)
  };
}
