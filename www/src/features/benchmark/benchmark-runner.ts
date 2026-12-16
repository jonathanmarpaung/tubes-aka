import { ApiRequestError } from "@/services/api-client";
import {
  createTree,
  destroyTree,
  getNodeCount,
  getServerStatus,
  insertRecord,
  measureTraversal,
} from "@/services/bst-api";
import type { DatasetRecord } from "@/features/dataset/dataset.types";
import type {
  BenchmarkCheckpoint,
  BenchmarkConfig,
  BenchmarkMethod,
  BenchmarkOrder,
  BenchmarkProgress,
} from "./benchmark.types";
import { summarizeMeasurement } from "./benchmark-utils";

function ensureNotAborted(signal: AbortSignal) {
  if (signal.aborted) {
    throw new DOMException("Benchmark dihentikan oleh pengguna.", "AbortError");
  }
}

function formatCombination(method: BenchmarkMethod, order: BenchmarkOrder) {
  return `${method} / ${order}`;
}

export async function executeBenchmark(
  records: DatasetRecord[],
  config: BenchmarkConfig,
  signal: AbortSignal,
  onProgress: (progress: BenchmarkProgress) => void,
  onCheckpoint: (checkpoint: BenchmarkCheckpoint) => Promise<void>,
) {
  if (records.length === 0) {
    throw new Error("Dataset kosong. Import CSV terlebih dahulu.");
  }

  if (config.methods.length === 0 || config.orders.length === 0) {
    throw new Error("Pilih minimal satu method dan satu traversal order.");
  }

  if (!Number.isInteger(config.batchSize) || config.batchSize < 1) {
    throw new Error("Ukuran checkpoint harus berupa bilangan bulat positif.");
  }

  if (!Number.isInteger(config.warmupRuns) || config.warmupRuns < 0 || config.warmupRuns > 10) {
    throw new Error("Jumlah warm-up harus berada pada rentang 0–10.");
  }

  if (!Number.isInteger(config.sampleRuns) || config.sampleRuns < 1 || config.sampleRuns > 30) {
    throw new Error("Jumlah pengukuran harus berada pada rentang 1–30.");
  }

  const totalBatches = Math.ceil(records.length / config.batchSize);
  const combinations = config.orders.flatMap((order) =>
    config.methods.map((method) => ({ method, order })),
  );
  const totalMeasurementRequests =
    combinations.length * (config.warmupRuns + config.sampleRuns);
  let previousNodeCount = 0;

  onProgress({
    stage: "preparing",
    message: "Memeriksa status server dan menyiapkan BST baru.",
    processedRecords: 0,
    totalRecords: records.length,
    nodeCount: null,
    currentBatch: 0,
    totalBatches,
    measurement: null,
  });

  ensureNotAborted(signal);
  const serverStatus = await getServerStatus(signal);

  if (!serverStatus.treeReady && serverStatus.message.toLowerCase().includes("anomaly")) {
    throw new Error(`Server melaporkan kondisi tidak normal: ${serverStatus.message}`);
  }

  if (serverStatus.treeReady) {
    await destroyTree(signal);
  }

  ensureNotAborted(signal);
  await createTree(signal);
  previousNodeCount = await getNodeCount(signal);

  if (previousNodeCount !== 0) {
    throw new Error(
      `BST baru seharusnya kosong, tetapi /count mengembalikan ${previousNodeCount} node. Eksperimen dihentikan.`,
    );
  }

  for (let offset = 0; offset < records.length; offset += config.batchSize) {
    ensureNotAborted(signal);

    const batch = records.slice(offset, offset + config.batchSize);
    const currentBatch = Math.floor(offset / config.batchSize) + 1;
    const processedRecords = offset + batch.length;

    onProgress({
      stage: "inserting",
      message: `Mengirim record ${offset + 1}–${processedRecords} dari ${records.length}.`,
      processedRecords: offset,
      totalRecords: records.length,
      nodeCount: previousNodeCount,
      currentBatch,
      totalBatches,
      measurement: null,
    });

    for (let index = 0; index < batch.length; index += 1) {
      ensureNotAborted(signal);
      const record = batch[index];

      try {
        await insertRecord(record, signal);
      } catch (cause) {
        if (cause instanceof DOMException && cause.name === "AbortError") {
          throw cause;
        }

        if (cause instanceof ApiRequestError && cause.outcomeUnknown) {
          throw new Error(
            `Tidak ada konfirmasi untuk insertion CSV baris ${record.sourceRecord}. Server mungkin sudah menerima record tersebut. Request tidak diulang; mulai eksperimen baru agar tree dibangun ulang dari awal.`,
          );
        }

        throw new Error(
          `Insertion CSV baris ${record.sourceRecord} (${record.name}) gagal: ${cause instanceof Error ? cause.message : "Kesalahan tidak diketahui."}`,
        );
      }

      const insertedInBatch = index + 1;
      if (insertedInBatch % 10 === 0 || insertedInBatch === batch.length) {
        onProgress({
          stage: "inserting",
          message: `Record ${offset + insertedInBatch} dari ${records.length} berhasil dikirim.`,
          processedRecords: offset + insertedInBatch,
          totalRecords: records.length,
          nodeCount: previousNodeCount,
          currentBatch,
          totalBatches,
          measurement: null,
        });
      }
    }

    ensureNotAborted(signal);
    const nodeCount = await getNodeCount(signal);

    if (nodeCount < previousNodeCount) {
      throw new Error(
        "Jumlah node server berkurang setelah insertion. Benchmark dihentikan karena kondisi BST tidak konsisten.",
      );
    }

    previousNodeCount = nodeCount;

    onProgress({
      stage: "measuring",
      message: `Mengukur ${combinations.length} kombinasi pada ${nodeCount.toLocaleString("id-ID")} node.`,
      processedRecords,
      totalRecords: records.length,
      nodeCount,
      currentBatch,
      totalBatches,
      measurement: {
        completed: 0,
        total: totalMeasurementRequests,
        label: "Menyiapkan pengukuran traversal.",
      },
    });

    const sampleMap = new Map<string, number[]>();
    for (const combination of combinations) {
      sampleMap.set(formatCombination(combination.method, combination.order), []);
    }

    let completedMeasurementRequests = 0;

    for (let warmup = 0; warmup < config.warmupRuns; warmup += 1) {
      for (const combination of combinations) {
        ensureNotAborted(signal);
        const label = `Warm-up ${warmup + 1}/${config.warmupRuns} · ${formatCombination(combination.method, combination.order)}`;
        onProgress({
          stage: "measuring",
          message: label,
          processedRecords,
          totalRecords: records.length,
          nodeCount,
          currentBatch,
          totalBatches,
          measurement: {
            completed: completedMeasurementRequests,
            total: totalMeasurementRequests,
            label,
          },
        });

        await measureTraversal(combination.method, combination.order, signal);
        completedMeasurementRequests += 1;
      }
    }

    for (let sample = 0; sample < config.sampleRuns; sample += 1) {
      const sampleOrder = sample % 2 === 0 ? combinations : [...combinations].reverse();

      for (const combination of sampleOrder) {
        ensureNotAborted(signal);
        const label = `Sample ${sample + 1}/${config.sampleRuns} · ${formatCombination(combination.method, combination.order)}`;
        onProgress({
          stage: "measuring",
          message: label,
          processedRecords,
          totalRecords: records.length,
          nodeCount,
          currentBatch,
          totalBatches,
          measurement: {
            completed: completedMeasurementRequests,
            total: totalMeasurementRequests,
            label,
          },
        });

        const durationNs = await measureTraversal(
          combination.method,
          combination.order,
          signal,
        );
        sampleMap.get(formatCombination(combination.method, combination.order))!.push(durationNs);
        completedMeasurementRequests += 1;
      }
    }

    const measurements = combinations.map((combination) =>
      summarizeMeasurement(
        combination.method,
        combination.order,
        sampleMap.get(formatCombination(combination.method, combination.order)) ?? [],
      ),
    );

    const checkpoint: BenchmarkCheckpoint = {
      id: `${Date.now()}-${processedRecords}`,
      processedRecords,
      nodeCount,
      measuredAt: new Date().toISOString(),
      measurements,
    };

    await onCheckpoint(checkpoint);

    onProgress({
      stage: "measuring",
      message: `Checkpoint ${currentBatch} dari ${totalBatches} berhasil disimpan.`,
      processedRecords,
      totalRecords: records.length,
      nodeCount,
      currentBatch,
      totalBatches,
      measurement: null,
    });
  }

  onProgress({
    stage: "completed",
    message: "Seluruh dataset berhasil diukur.",
    processedRecords: records.length,
    totalRecords: records.length,
    nodeCount: previousNodeCount,
    currentBatch: totalBatches,
    totalBatches,
    measurement: null,
  });
}
