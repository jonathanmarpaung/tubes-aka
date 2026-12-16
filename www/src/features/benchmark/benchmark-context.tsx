import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { StoredDataset } from "@/features/dataset/dataset.types";
import { useSystem } from "@/features/system/system-context";
import { getLatestBenchmarkRun, saveBenchmarkRun } from "./benchmark-db";
import { executeBenchmark } from "./benchmark-runner";
import type {
  BenchmarkConfig,
  BenchmarkProgress,
  BenchmarkRun,
} from "./benchmark.types";

type BenchmarkContextValue = {
  latestRun: BenchmarkRun | null;
  isLoading: boolean;
  isRunning: boolean;
  progress: BenchmarkProgress | null;
  error: string | null;
  startBenchmark: (dataset: StoredDataset, config: BenchmarkConfig) => Promise<void>;
  cancelBenchmark: () => void;
};

const BenchmarkContext = createContext<BenchmarkContextValue | null>(null);

export function BenchmarkProvider({ children }: { children: ReactNode }) {
  const [latestRun, setLatestRun] = useState<BenchmarkRun | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRunning, setIsRunning] = useState(false);
  const [progress, setProgress] = useState<BenchmarkProgress | null>(null);
  const [error, setError] = useState<string | null>(null);
  const controllerRef = useRef<AbortController | null>(null);
  const { setPollingPaused, refresh } = useSystem();

  useEffect(() => {
    let active = true;

    getLatestBenchmarkRun()
      .then(async (run) => {
        if (!active || !run) return;

        if (run.status === "running") {
          const interruptedRun: BenchmarkRun = {
            ...run,
            status: "interrupted",
            completedAt: new Date().toISOString(),
            error: "Browser dimuat ulang ketika benchmark masih berjalan. Status BST di server tidak dapat dipastikan.",
          };
          setLatestRun(interruptedRun);
          await saveBenchmarkRun(interruptedRun);
          return;
        }

        setLatestRun(run);
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(cause instanceof Error ? cause.message : "Gagal memuat hasil benchmark.");
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const startBenchmark = useCallback(
    async (dataset: StoredDataset, config: BenchmarkConfig) => {
      if (controllerRef.current) {
        throw new Error("Benchmark sedang berjalan.");
      }

      const controller = new AbortController();
      controllerRef.current = controller;
      setIsRunning(true);
      setError(null);
      setPollingPaused(true);

      let activeRun: BenchmarkRun = {
        id: crypto.randomUUID(),
        fileName: dataset.metadata.fileName,
        startedAt: new Date().toISOString(),
        completedAt: null,
        status: "running",
        config,
        totalRecords: dataset.records.length,
        processedRecords: 0,
        checkpoints: [],
        error: null,
      };

      setLatestRun(activeRun);
      setProgress({
        stage: "preparing",
        message: "Menyiapkan eksperimen.",
        processedRecords: 0,
        totalRecords: dataset.records.length,
        nodeCount: null,
        currentBatch: 0,
        totalBatches: Math.ceil(dataset.records.length / config.batchSize),
        measurement: null,
      });

      try {
        await saveBenchmarkRun(activeRun);

        await executeBenchmark(
          dataset.records,
          config,
          controller.signal,
          setProgress,
          async (checkpoint) => {
            activeRun = {
              ...activeRun,
              processedRecords: checkpoint.processedRecords,
              checkpoints: [...activeRun.checkpoints, checkpoint],
            };
            setLatestRun(activeRun);
            await saveBenchmarkRun(activeRun);
          },
        );

        activeRun = {
          ...activeRun,
          status: "completed",
          completedAt: new Date().toISOString(),
          processedRecords: dataset.records.length,
        };
        setLatestRun(activeRun);
        await saveBenchmarkRun(activeRun);
      } catch (cause) {
        const wasCancelled = controller.signal.aborted ||
          (cause instanceof DOMException && cause.name === "AbortError");
        const message = cause instanceof Error ? cause.message : "Benchmark mengalami kesalahan.";

        activeRun = {
          ...activeRun,
          status: wasCancelled ? "cancelled" : "interrupted",
          completedAt: new Date().toISOString(),
          error: wasCancelled
            ? "Benchmark dihentikan. Jika proses sudah masuk ke tahap insertion, BST mungkin berisi dataset parsial. Mulai eksperimen baru untuk membangun ulang BST sebelum melanjutkan."
            : message,
        };
        setLatestRun(activeRun);
        setError(activeRun.error);
        setProgress((current) => current
          ? { ...current, stage: "interrupted", message: activeRun.error ?? message }
          : null);
        await saveBenchmarkRun(activeRun).catch(() => undefined);
      } finally {
        controllerRef.current = null;
        setIsRunning(false);
        setPollingPaused(false);
        await refresh();
      }
    },
    [refresh, setPollingPaused],
  );

  const cancelBenchmark = useCallback(() => {
    controllerRef.current?.abort();
  }, []);

  const value = useMemo(
    () => ({
      latestRun,
      isLoading,
      isRunning,
      progress,
      error,
      startBenchmark,
      cancelBenchmark,
    }),
    [latestRun, isLoading, isRunning, progress, error, startBenchmark, cancelBenchmark],
  );

  return <BenchmarkContext.Provider value={value}>{children}</BenchmarkContext.Provider>;
}

export function useBenchmark() {
  const context = useContext(BenchmarkContext);

  if (!context) {
    throw new Error("useBenchmark must be used within BenchmarkProvider.");
  }

  return context;
}
