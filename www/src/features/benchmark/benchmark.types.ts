export const BENCHMARK_METHODS = ["iterative", "recursive"] as const;
export const BENCHMARK_ORDERS = ["preorder", "inorder", "postorder"] as const;

export type BenchmarkMethod = (typeof BENCHMARK_METHODS)[number];
export type BenchmarkOrder = (typeof BENCHMARK_ORDERS)[number];
export type BenchmarkRunStatus = "running" | "completed" | "interrupted" | "cancelled";
export type BenchmarkStage = "preparing" | "inserting" | "measuring" | "completed" | "interrupted";

export type BenchmarkConfig = {
  batchSize: number;
  warmupRuns: number;
  sampleRuns: number;
  methods: BenchmarkMethod[];
  orders: BenchmarkOrder[];
};

export type BenchmarkMetric = {
  method: BenchmarkMethod;
  order: BenchmarkOrder;
  samplesNs: number[];
  minNs: number;
  medianNs: number;
  meanNs: number;
  maxNs: number;
};

export type BenchmarkCheckpoint = {
  id: string;
  processedRecords: number;
  nodeCount: number;
  measuredAt: string;
  measurements: BenchmarkMetric[];
};

export type BenchmarkRun = {
  id: string;
  fileName: string;
  startedAt: string;
  completedAt: string | null;
  status: BenchmarkRunStatus;
  config: BenchmarkConfig;
  totalRecords: number;
  processedRecords: number;
  checkpoints: BenchmarkCheckpoint[];
  error: string | null;
};

export type BenchmarkMeasurementProgress = {
  completed: number;
  total: number;
  label: string;
};

export type BenchmarkProgress = {
  stage: BenchmarkStage;
  message: string;
  processedRecords: number;
  totalRecords: number;
  nodeCount: number | null;
  currentBatch: number;
  totalBatches: number;
  measurement: BenchmarkMeasurementProgress | null;
};
