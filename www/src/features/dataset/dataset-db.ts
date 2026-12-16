import type {
  DatasetMetadata,
  DatasetRecord,
  StoredDataset,
} from "./dataset.types";

type MetadataEntry = {
  key: "current";
  value: DatasetMetadata;
};

const DATABASE_NAME = "bst-benchmark";
const DATABASE_VERSION = 1;
const RECORDS_STORE = "records";
const METADATA_STORE = "metadata";

let databasePromise: Promise<IDBDatabase> | null = null;

function openDatabase() {
  if (typeof indexedDB === "undefined") {
    return Promise.reject(
      new Error("Browser ini tidak mendukung IndexedDB."),
    );
  }

  if (!databasePromise) {
    databasePromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);

      request.onupgradeneeded = () => {
        const database = request.result;

        if (!database.objectStoreNames.contains(RECORDS_STORE)) {
          database.createObjectStore(RECORDS_STORE, { keyPath: "id" });
        }

        if (!database.objectStoreNames.contains(METADATA_STORE)) {
          database.createObjectStore(METADATA_STORE, { keyPath: "key" });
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
        reject(request.error ?? new Error("Gagal membuka IndexedDB."));
      };

      request.onblocked = () => {
        databasePromise = null;
        reject(
          new Error(
            "Database sedang digunakan oleh tab lain. Tutup tab aplikasi lain lalu coba lagi.",
          ),
        );
      };
    });
  }

  return databasePromise;
}

export async function saveDataset(dataset: StoredDataset) {
  const database = await openDatabase();

  await new Promise<void>((resolve, reject) => {
    const transaction = database.transaction(
      [RECORDS_STORE, METADATA_STORE],
      "readwrite",
    );
    const recordsStore = transaction.objectStore(RECORDS_STORE);
    const metadataStore = transaction.objectStore(METADATA_STORE);

    transaction.oncomplete = () => resolve();
    transaction.onerror = () => {
      reject(transaction.error ?? new Error("Gagal menyimpan dataset."));
    };
    transaction.onabort = () => {
      reject(transaction.error ?? new Error("Penyimpanan dataset dibatalkan."));
    };

    recordsStore.clear();

    for (const record of dataset.records) {
      recordsStore.put(record);
    }

    metadataStore.put({
      key: "current",
      value: dataset.metadata,
    } satisfies MetadataEntry);
  });
}

export async function getStoredDataset(): Promise<StoredDataset | null> {
  const database = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(
      [RECORDS_STORE, METADATA_STORE],
      "readonly",
    );
    const recordsRequest = transaction
      .objectStore(RECORDS_STORE)
      .getAll() as IDBRequest<DatasetRecord[]>;
    const metadataRequest = transaction
      .objectStore(METADATA_STORE)
      .get("current") as IDBRequest<MetadataEntry | undefined>;

    let records: DatasetRecord[] = [];
    let metadata: DatasetMetadata | undefined;

    recordsRequest.onsuccess = () => {
      records = recordsRequest.result;
    };

    metadataRequest.onsuccess = () => {
      metadata = metadataRequest.result?.value;
    };

    transaction.oncomplete = () => {
      if (!metadata) {
        resolve(null);
        return;
      }

      records.sort((left, right) => left.sourceRecord - right.sourceRecord);

      const legacyMetadata = metadata as DatasetMetadata & {
        duplicateNameCount?: number;
        duplicatePopulationCount?: number;
        pathEscapedNameCount?: number;
      };
      const populationCounts = new Map<number, number>();
      for (const record of records) {
        populationCounts.set(
          record.population,
          (populationCounts.get(record.population) ?? 0) + 1,
        );
      }

      const migratedMetadata: DatasetMetadata = {
        ...metadata,
        duplicatePopulationCount:
          legacyMetadata.duplicatePopulationCount ??
          [...populationCounts.values()].reduce(
            (total, count) => total + Math.max(0, count - 1),
            0,
          ),
        pathEscapedNameCount:
          legacyMetadata.pathEscapedNameCount ??
          records.filter((record) => record.name.includes("/")).length,
      };
      delete (migratedMetadata as DatasetMetadata & { duplicateNameCount?: number })
        .duplicateNameCount;

      resolve({ records, metadata: migratedMetadata });
    };

    transaction.onerror = () => {
      reject(transaction.error ?? new Error("Gagal membaca dataset."));
    };
  });
}


export async function deleteStoredDataset() {
  const database = await openDatabase();

  await new Promise<void>((resolve, reject) => {
    const transaction = database.transaction(
      [RECORDS_STORE, METADATA_STORE],
      "readwrite",
    );

    transaction.objectStore(RECORDS_STORE).clear();
    transaction.objectStore(METADATA_STORE).clear();

    transaction.oncomplete = () => resolve();
    transaction.onerror = () => {
      reject(transaction.error ?? new Error("Gagal menghapus dataset."));
    };
    transaction.onabort = () => {
      reject(transaction.error ?? new Error("Penghapusan dataset dibatalkan."));
    };
  });
}
