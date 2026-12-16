import { useRef, useState } from "react";
import { FileSpreadsheet, LoaderCircle, Upload } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";

type CsvUploadProps = {
  isImporting: boolean;
  isDisabled?: boolean;
  onFileSelected: (file: File) => void;
};

export function CsvUpload({
  isImporting,
  isDisabled = false,
  onFileSelected,
}: CsvUploadProps) {
  const isBusy = isImporting || isDisabled;
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  function selectFile(file?: File) {
    if (!file || isBusy) {
      return;
    }

    onFileSelected(file);

    if (inputRef.current) {
      inputRef.current.value = "";
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <CardTitle>Import CSV</CardTitle>
            <CardDescription>
              Select a village population CSV file. The parsed dataset stays in
              this browser and is not sent to the API during import.
            </CardDescription>
          </div>
          <Badge variant="outline">Client-side storage</Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div
          onDragEnter={(event) => {
            event.preventDefault();
            setIsDragging(true);
          }}
          onDragOver={(event) => event.preventDefault()}
          onDragLeave={(event) => {
            event.preventDefault();
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
              setIsDragging(false);
            }
          }}
          onDrop={(event) => {
            event.preventDefault();
            setIsDragging(false);
            selectFile(event.dataTransfer.files[0]);
          }}
          className={`flex flex-col items-center justify-center gap-4 rounded-lg border border-dashed px-6 py-10 text-center transition-colors ${
            isDragging ? "border-primary bg-muted/50" : "border-border"
          }`}
        >
          <div className="flex size-12 items-center justify-center rounded-lg bg-muted">
            {isImporting ? (
              <LoaderCircle className="size-6 animate-spin text-muted-foreground" />
            ) : (
              <FileSpreadsheet className="size-6 text-muted-foreground" />
            )}
          </div>
          <div className="max-w-xl space-y-1">
            <p className="font-medium">
              {isImporting ? "Processing CSV file..." : "Drop your CSV file here"}
            </p>
            <p className="text-sm text-muted-foreground">
              {isImporting
                ? "The file is being parsed and saved locally."
                : "You can also browse files from your computer."}
            </p>
          </div>
          <Input
            ref={inputRef}
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            disabled={isBusy}
            onChange={(event) => selectFile(event.target.files?.[0])}
          />
          <Button
            type="button"
            variant="outline"
            disabled={isBusy}
            onClick={() => inputRef.current?.click()}
          >
            {isImporting ? (
              <LoaderCircle className="mr-2 size-4 animate-spin" />
            ) : (
              <Upload className="mr-2 size-4" />
            )}
            {isImporting ? "Importing..." : "Choose CSV file"}
          </Button>
        </div>
        <div className="mt-4 space-y-1">
          <p className="text-xs text-muted-foreground">
            Required headers: kode_provinsi, nama_provinsi, kode_kabupaten,
            nama_kabupaten, kode_kecamatan, nama_kecamatan, kode_desa,
            nama_desa, jumlah_penduduk.
          </p>
          <p className="text-xs text-muted-foreground">
            Only nama_desa and jumlah_penduduk are retained for BST insertion.
            The other seven columns are required in the header but their values
            are not stored.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
