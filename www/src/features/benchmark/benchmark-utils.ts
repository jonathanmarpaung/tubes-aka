import type {
  BenchmarkMetric,
  BenchmarkMethod,
  BenchmarkOrder,
} from "./benchmark.types";

export function summarizeMeasurement(
  method: BenchmarkMethod,
  order: BenchmarkOrder,
  sourceSamplesNs: number[],
): BenchmarkMetric {
  const samplesNs = [...sourceSamplesNs];

  if (samplesNs.length === 0 || samplesNs.some((value) => !Number.isFinite(value) || value < 0)) {
    throw new Error(
      `Sampel waktu ${method}/${order} tidak valid.`,
    );
  }

  const sorted = [...samplesNs].sort((left, right) => left - right);
  const middle = Math.floor(sorted.length / 2);
  const medianNs =
    sorted.length % 2 === 0
      ? (sorted[middle - 1] + sorted[middle]) / 2
      : sorted[middle];

  return {
    method,
    order,
    samplesNs,
    minNs: sorted[0],
    medianNs,
    meanNs: samplesNs.reduce((total, value) => total + value, 0) / samplesNs.length,
    maxNs: sorted[sorted.length - 1],
  };
}

export function formatDuration(nanoseconds: number | null | undefined) {
  if (nanoseconds === null || nanoseconds === undefined || !Number.isFinite(nanoseconds)) {
    return "—";
  }

  if (nanoseconds < 1_000) {
    return `${nanoseconds.toFixed(0)} ns`;
  }

  if (nanoseconds < 1_000_000) {
    return `${(nanoseconds / 1_000).toFixed(2)} µs`;
  }

  if (nanoseconds < 1_000_000_000) {
    return `${(nanoseconds / 1_000_000).toFixed(3)} ms`;
  }

  return `${(nanoseconds / 1_000_000_000).toFixed(3)} s`;
}

export function findMetric(
  metrics: BenchmarkMetric[],
  method: BenchmarkMethod,
  order: BenchmarkOrder,
) {
  return metrics.find((metric) => metric.method === method && metric.order === order);
}

export function getSelectedOrders(
  orders: BenchmarkOrder[],
  requested: BenchmarkOrder,
): BenchmarkOrder {
  return orders.includes(requested) ? requested : (orders[0] ?? "inorder");
}
