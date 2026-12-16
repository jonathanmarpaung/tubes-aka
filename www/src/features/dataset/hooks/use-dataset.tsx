import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { parseCsvFile } from "../csv-parser";
import { deleteStoredDataset, getStoredDataset, saveDataset } from "../dataset-db";
import type { StoredDataset } from "../dataset.types";

type DatasetContextValue = {
  dataset: StoredDataset | null;
  isLoading: boolean;
  isImporting: boolean;
  error: string | null;
  importCsv: (file: File) => Promise<void>;
  clearDataset: () => Promise<void>;
};

const DatasetContext = createContext<DatasetContextValue | null>(null);

export function DatasetProvider({ children }: { children: ReactNode }) {
  const [dataset, setDataset] = useState<StoredDataset | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isImporting, setIsImporting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    getStoredDataset()
      .then((storedDataset) => {
        if (active) setDataset(storedDataset);
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(cause instanceof Error ? cause.message : "Gagal memuat dataset dari browser.");
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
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
      setError(cause instanceof Error ? cause.message : "Terjadi kesalahan saat mengimpor CSV.");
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
      setError(cause instanceof Error ? cause.message : "Gagal menghapus dataset.");
    }
  }, []);

  const value = useMemo(
    () => ({ dataset, isLoading, isImporting, error, importCsv, clearDataset }),
    [dataset, isLoading, isImporting, error, importCsv, clearDataset],
  );

  return <DatasetContext.Provider value={value}>{children}</DatasetContext.Provider>;
}

export function useDataset() {
  const context = useContext(DatasetContext);

  if (!context) {
    throw new Error("useDataset must be used within DatasetProvider.");
  }

  return context;
}
