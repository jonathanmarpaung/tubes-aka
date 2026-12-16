import Papa from "papaparse";
import type {
  DatasetIssue,
  DatasetMetadata,
  DatasetRecord,
  ParsedDataset,
} from "./dataset.types";

const REQUIRED_HEADERS = [
  "kode_provinsi",
  "nama_provinsi",
  "kode_kabupaten",
  "nama_kabupaten",
  "kode_kecamatan",
  "nama_kecamatan",
  "kode_desa",
  "nama_desa",
  "jumlah_penduduk",
] as const;

const MAX_ISSUES = 10;
const WORKER_FILE_SIZE = 512 * 1024;
const MAX_POPULATION = 2_147_483_647;

function addIssue(issues: DatasetIssue[], record: number, message: string) {
  if (issues.length < MAX_ISSUES) {
    issues.push({ record, message });
  }
}

function countDuplicatePopulationKeys(records: DatasetRecord[]) {
  const counts = new Map<number, number>();

  for (const record of records) {
    counts.set(record.population, (counts.get(record.population) ?? 0) + 1);
  }

  let duplicateCount = 0;

  for (const count of counts.values()) {
    duplicateCount += Math.max(0, count - 1);
  }

  return duplicateCount;
}

function createMetadata(
  file: File,
  sourceRecordCount: number,
  records: DatasetRecord[],
  invalidRecordCount: number,
  issues: DatasetIssue[],
): DatasetMetadata {
  return {
    fileName: file.name,
    fileSize: file.size,
    importedAt: new Date().toISOString(),
    sourceRecordCount,
    validRecordCount: records.length,
    invalidRecordCount,
    duplicatePopulationCount: countDuplicatePopulationKeys(records),
    pathEscapedNameCount: records.filter((record) => record.name.includes("/")).length,
    issues,
  };
}

export function parseCsvFile(file: File): Promise<ParsedDataset> {
  if (!file.name.toLowerCase().endsWith(".csv")) {
    return Promise.reject(new Error("Pilih file dengan ekstensi .csv."));
  }

  return new Promise((resolve, reject) => {
    Papa.parse<Record<string, string>>(file, {
      header: true,
      skipEmptyLines: "greedy",
      worker: file.size >= WORKER_FILE_SIZE,
      complete: (result) => {
        try {
          const originalHeaders = result.meta.fields ?? [];
          const normalizedHeaders = originalHeaders.map((header) =>
            header.replace(/^\uFEFF/, "").trim(),
          );
          const missingHeaders = REQUIRED_HEADERS.filter(
            (header) => !normalizedHeaders.includes(header),
          );
          const duplicatedHeaders = normalizedHeaders.filter(
            (header, index) => normalizedHeaders.indexOf(header) !== index,
          );

          if (duplicatedHeaders.length > 0) {
            reject(
              new Error(
                `Header CSV memiliki nama kolom duplikat: ${[...new Set(duplicatedHeaders)].join(", ")}.`,
              ),
            );
            return;
          }

          if (missingHeaders.length > 0) {
            reject(
              new Error(
                `Header CSV tidak lengkap. Kolom yang tidak ditemukan: ${missingHeaders.join(", ")}.`,
              ),
            );
            return;
          }

          const nameColumn =
            originalHeaders[normalizedHeaders.indexOf("nama_desa")] ??
            "nama_desa";
          const populationColumn =
            originalHeaders[normalizedHeaders.indexOf("jumlah_penduduk")] ??
            "jumlah_penduduk";
          const parserErrorRows = new Set(
            result.errors.map((error) => error.row),
          );
          const records: DatasetRecord[] = [];
          const issues: DatasetIssue[] = [];
          let invalidRecordCount = 0;

          for (let index = 0; index < result.data.length; index += 1) {
            const row = result.data[index];
            const sourceRecord = index + 2;

            if (parserErrorRows.has(index)) {
              invalidRecordCount += 1;
              addIssue(
                issues,
                sourceRecord,
                "Format baris tidak dapat dibaca oleh parser CSV.",
              );
              continue;
            }

            const name = String(row[nameColumn] ?? "").trim();
            const rawPopulation = String(row[populationColumn] ?? "").trim();

            if (!name && !rawPopulation) {
              continue;
            }

            if (!name) {
              invalidRecordCount += 1;
              addIssue(issues, sourceRecord, "Kolom nama_desa kosong.");
              continue;
            }

            if (!/^\d+$/.test(rawPopulation)) {
              invalidRecordCount += 1;
              addIssue(
                issues,
                sourceRecord,
                "jumlah_penduduk harus berupa bilangan bulat non-negatif tanpa pemisah ribuan.",
              );
              continue;
            }

            const population = Number(rawPopulation);

            if (!Number.isSafeInteger(population) || population > MAX_POPULATION) {
              invalidRecordCount += 1;
              addIssue(
                issues,
                sourceRecord,
                "jumlah_penduduk harus berada dalam rentang int yang diterima server (0–2.147.483.647).",
              );
              continue;
            }

            records.push({
              id: String(sourceRecord),
              sourceRecord,
              name,
              population,
            });
          }

          if (records.length === 0) {
            reject(
              new Error(
                "Tidak ada record valid yang dapat diimpor. Periksa kembali isi CSV dan kolom nama_desa serta jumlah_penduduk.",
              ),
            );
            return;
          }

          const metadata = createMetadata(
            file,
            result.data.length,
            records,
            invalidRecordCount,
            issues,
          );

          resolve({ records, metadata });
        } catch (error) {
          reject(
            error instanceof Error
              ? error
              : new Error("Terjadi kesalahan saat memproses CSV."),
          );
        }
      },
      error: (error) => {
        reject(new Error(`Gagal membaca CSV: ${error.message}`));
      },
    });
  });
}
