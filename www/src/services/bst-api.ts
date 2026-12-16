import { apiRequest } from "./api-client";
import type {
  BenchmarkMethod,
  BenchmarkOrder,
} from "@/features/benchmark/benchmark.types";
import type { DatasetRecord } from "@/features/dataset/dataset.types";

export type ApiEnvelope<T = undefined> = {
  status: boolean;
  message?: string;
  data?: T;
};

export type ServerStatus = {
  treeReady: boolean;
  message: string;
};

function assertSuccess<T>(response: ApiEnvelope<T>, fallback: string): T | undefined {
  if (!response.status) {
    throw new Error(response.message || fallback);
  }

  return response.data;
}

export async function getServerStatus(signal?: AbortSignal): Promise<ServerStatus> {
  const response = await apiRequest<ApiEnvelope>("/status", { signal });

  return {
    treeReady: response.status,
    message: response.message ?? (response.status ? "The tree is ready." : "The tree is not ready."),
  };
}

export async function createTree(signal?: AbortSignal) {
  const response = await apiRequest<ApiEnvelope>("/create", {
    method: "POST",
    signal,
  });

  assertSuccess(response, "Gagal membuat BST.");
}

export async function destroyTree(signal?: AbortSignal) {
  const response = await apiRequest<ApiEnvelope>("/destroy", {
    method: "DELETE",
    signal,
  });

  assertSuccess(response, "Gagal menghapus BST.");
}

export async function insertRecord(record: DatasetRecord, signal?: AbortSignal) {
  const name = record.name.trim();

  if (!name) {
    throw new Error("Nama desa tidak boleh kosong.");
  }

  if (!Number.isInteger(record.population) || record.population < 0 || record.population > 2_147_483_647) {
    throw new Error(`Populasi untuk record ${record.sourceRecord} berada di luar rentang int yang didukung server.`);
  }

  const apiName = name.replaceAll("/", "∕");
  const path = `/insert/${encodeURIComponent(apiName)}/${record.population}`;
  const response = await apiRequest<ApiEnvelope>(path, {
    method: "POST",
    signal,
    timeoutMs: 30_000,
  });

  assertSuccess(response, `Gagal memasukkan record CSV baris ${record.sourceRecord}.`);
}

export async function getNodeCount(signal?: AbortSignal): Promise<number> {
  const response = await apiRequest<ApiEnvelope<number>>("/count", { signal });
  const count = assertSuccess(response, "Gagal mengambil jumlah node.");

  if (!Number.isSafeInteger(count) || (count ?? -1) < 0) {
    throw new Error("API mengembalikan jumlah node yang tidak valid.");
  }

  return count as number;
}

export async function measureTraversal(
  method: BenchmarkMethod,
  order: BenchmarkOrder,
  signal?: AbortSignal,
): Promise<number> {
  const response = await apiRequest<ApiEnvelope<number>>(
    `/measure/${method}/${order}`,
    { signal, timeoutMs: 60_000 },
  );
  const duration = assertSuccess(response, `Pengukuran ${method}/${order} gagal.`);

  if (!Number.isSafeInteger(duration) || (duration ?? -1) < 0) {
    throw new Error(`API mengembalikan durasi ${method}/${order} yang tidak valid.`);
  }

  return duration as number;
}
