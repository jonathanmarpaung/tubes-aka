import { AlertCircle, AlertTriangle, LoaderCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent } from "@/components/ui/card";
import { CsvUpload } from "@/features/dataset/components/csv-upload";
import { DatasetPreview } from "@/features/dataset/components/dataset-preview";
import { DatasetSummary } from "@/features/dataset/components/dataset-summary";
import { useDataset } from "@/features/dataset/hooks/use-dataset";
import { useBenchmark } from "@/features/benchmark/benchmark-context";

export function DatasetPage() {
  const { isRunning } = useBenchmark();
  const {
    dataset,
    error,
    isImporting,
    isLoading,
    importCsv,
    clearDataset,
  } = useDataset();

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold tracking-tight">Dataset</h1>
        <p className="text-sm text-muted-foreground">
          Import village population data, validate its records, and prepare the
          local dataset for incremental BST insertion.
        </p>
      </div>

      <CsvUpload
        isImporting={isImporting}
        isDisabled={isLoading || isRunning}
        onFileSelected={importCsv}
      />

      {isRunning && (
        <Alert>
          <AlertCircle className="size-4" />
          <AlertTitle>Dataset is locked during benchmark</AlertTitle>
          <AlertDescription>CSV replacement and deletion are disabled until the current experiment finishes or is stopped.</AlertDescription>
        </Alert>
      )}

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="size-4" />
          <AlertTitle>Dataset operation failed</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {isLoading ? (
        <Card>
          <CardContent className="flex min-h-28 items-center justify-center gap-2 text-sm text-muted-foreground">
            <LoaderCircle className="size-4 animate-spin" />
            Loading locally stored dataset...
          </CardContent>
        </Card>
      ) : dataset ? (
        <>
          <DatasetSummary
            metadata={dataset.metadata}
            onClear={clearDataset}
            isDisabled={isRunning}
          />

          {(dataset.metadata.invalidRecordCount > 0 ||
            dataset.metadata.duplicatePopulationCount > 0 ||
            dataset.metadata.pathEscapedNameCount > 0) && (
            <Alert>
              <AlertTriangle className="size-4" />
              <AlertTitle>Dataset imported with warnings</AlertTitle>
              <AlertDescription className="space-y-2">
                {dataset.metadata.invalidRecordCount > 0 && (
                  <p>
                    {dataset.metadata.invalidRecordCount} invalid record(s) were
                    excluded. Only valid records are stored.
                  </p>
                )}
                {dataset.metadata.duplicatePopulationCount > 0 && (
                  <p>
                    {dataset.metadata.duplicatePopulationCount} record(s) share
                    a population key with another record. They are retained,
                    not merged or removed. Confirm how the BST core handles
                    equal population keys before running the benchmark.
                  </p>
                )}
                {dataset.metadata.pathEscapedNameCount > 0 && (
                  <p>
                    {dataset.metadata.pathEscapedNameCount} village name(s)
                    contain '/'. The original names remain stored in this
                    browser. During insertion, the client substitutes this
                    character with '∕' (division slash) only in the API label so
                    the existing URL route can accept the record. The
                    population key is unchanged.
                  </p>
                )}
                {dataset.metadata.issues.length > 0 && (
                  <ul className="list-inside list-disc space-y-1">
                    {dataset.metadata.issues.map((issue, index) => (
                      <li key={`${issue.record}-${index}`}>
                        Record {issue.record}: {issue.message}
                      </li>
                    ))}
                  </ul>
                )}
                {dataset.metadata.invalidRecordCount >
                  dataset.metadata.issues.length && (
                  <p>
                    Only the first {dataset.metadata.issues.length} validation
                    issue(s) are shown here.
                  </p>
                )}
              </AlertDescription>
            </Alert>
          )}

          <DatasetPreview records={dataset.records} />
        </>
      ) : (
        <Card>
          <CardContent className="flex min-h-36 flex-col items-center justify-center gap-2 text-center">
            <p className="font-medium">No dataset stored</p>
            <p className="max-w-lg text-sm text-muted-foreground">
              Import a CSV file to create a local dataset. Nothing is sent to the
              C++ server until a later operation explicitly uses the API.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
