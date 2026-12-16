import { useCallback, useEffect, useState } from "react";
import { parseCsvFile } from "../csv-parser";
import { deleteStoredDataset, getStoredDataset, saveDataset } from "../dataset-db";
import type { StoredDataset } from "../dataset.types";

export function useDataset() {
  const [dataset, setDataset] = useState<StoredDataset | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isImporting, setIsImporting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isActive = true;

    getStoredDataset()
      .then((storedDataset) => {
        if (isActive) {
          setDataset(storedDataset);
        }
      })
      .catch((cause: unknown) => {
        if (isActive) {
          setError(
            cause instanceof Error
              ? cause.message
              : "Gagal memuat dataset dari browser.",
          );
        }
      })
      .finally(() => {
        if (isActive) {
          setIsLoading(false);
        }
      });

    return () => {
      isActive = false;
    };
  }, []);

  const importCsv = useCallback(async (file: File) => {
    setIsImporting(true);
    setError(null);

    try {
      const parsedDataset = await parseCsvFile(file);
      await saveDataset(parsedDataset);
      setDataset(parsedDataset);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Terjadi kesalahan saat mengimpor CSV.",
      );
    } finally {
      setIsImporting(false);
    }
  }, []);

  const clearDataset = useCallback(async () => {
    setError(null);

    try {
      await deleteStoredDataset();
      setDataset(null);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Gagal menghapus dataset.",
      );
    }
  }, []);

  return {
    dataset,
    error,
    isImporting,
    isLoading,
    importCsv,
    clearDataset,
  };
}
