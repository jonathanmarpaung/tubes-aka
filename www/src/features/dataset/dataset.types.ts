export type DatasetRecord = {
  id: string;
  sourceRecord: number;
  name: string;
  population: number;
};

export type DatasetIssue = {
  record: number;
  message: string;
};

export type DatasetMetadata = {
  fileName: string;
  fileSize: number;
  importedAt: string;
  sourceRecordCount: number;
  validRecordCount: number;
  invalidRecordCount: number;
  duplicatePopulationCount: number;
  pathEscapedNameCount: number;
  issues: DatasetIssue[];
};

export type StoredDataset = {
  records: DatasetRecord[];
  metadata: DatasetMetadata;
};

export type ParsedDataset = StoredDataset;
