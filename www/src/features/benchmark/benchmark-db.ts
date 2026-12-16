import type { BenchmarkRun } from "./benchmark.types";

const DATABASE_NAME = "bst-benchmark-results";
const DATABASE_VERSION = 1;
const RUNS_STORE = "runs";

let databasePromise: Promise<IDBDatabase> | null = null;

function openDatabase() {
  if (typeof indexedDB === "undefined") {
    return Promise.reject(new Error("Browser ini tidak mendukung IndexedDB."));
  }

  if (!databasePromise) {
    databasePromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);

      request.onupgradeneeded = () => {
        const database = request.result;
        if (!database.objectStoreNames.contains(RUNS_STORE)) {
          database.createObjectStore(RUNS_STORE, { keyPath: "id" });
        }
      };

      request.onsuccess = () => {
        const database = request.result;
        database.onversionchange = () => {
          database.close();
          databasePromise = null;
        };
        resolve(database);
      };

      request.onerror = () => {
        databasePromise = null;
        reject(request.error ?? new Error("Gagal membuka penyimpanan hasil."));
      };
    });
  }

  return databasePromise;
}

export async function saveBenchmarkRun(run: BenchmarkRun) {
  const database = await openDatabase();

  await new Promise<void>((resolve, reject) => {
    const transaction = database.transaction(RUNS_STORE, "readwrite");
    transaction.objectStore(RUNS_STORE).put(run);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error ?? new Error("Gagal menyimpan hasil benchmark."));
    transaction.onabort = () => reject(transaction.error ?? new Error("Penyimpanan hasil benchmark dibatalkan."));
  });
}

export async function getLatestBenchmarkRun(): Promise<BenchmarkRun | null> {
  const database = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(RUNS_STORE, "readonly");
    const request = transaction.objectStore(RUNS_STORE).getAll() as IDBRequest<BenchmarkRun[]>;

    request.onsuccess = () => {
      const runs = request.result;
      runs.sort((left, right) => right.startedAt.localeCompare(left.startedAt));
      resolve(runs[0] ?? null);
    };

    request.onerror = () => reject(request.error ?? new Error("Gagal membaca hasil benchmark."));
  });
}
