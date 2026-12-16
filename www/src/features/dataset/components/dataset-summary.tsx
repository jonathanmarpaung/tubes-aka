import { CalendarClock, Database, FileSpreadsheet, Rows3 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { DatasetMetadata } from "../dataset.types";

const numberFormatter = new Intl.NumberFormat("id-ID");

function formatBytes(bytes: number) {
  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

type DatasetSummaryProps = {
  metadata: DatasetMetadata;
  onClear: () => void;
  isDisabled?: boolean;
};

export function DatasetSummary({ metadata, onClear, isDisabled = false }: DatasetSummaryProps) {
  const cards = [
    {
      title: "Valid records",
      value: numberFormatter.format(metadata.validRecordCount),
      description: "Ready for BST insertion",
      icon: Rows3,
    },
    {
      title: "Invalid records",
      value: numberFormatter.format(metadata.invalidRecordCount),
      description: "Excluded during import",
      icon: Database,
    },
    {
      title: "Duplicate population keys",
      value: numberFormatter.format(metadata.duplicatePopulationCount),
      description: "Kept; review equal-key behavior",
      icon: FileSpreadsheet,
    },
  ];

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3 space-y-0">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <CardTitle className="text-base">Current dataset</CardTitle>
              <Badge variant="secondary">Stored locally</Badge>
            </div>
            <p className="break-all text-sm text-muted-foreground">
              {metadata.fileName}
            </p>
          </div>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline" size="sm" disabled={isDisabled}>
                Remove dataset
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Remove current dataset?</AlertDialogTitle>
                <AlertDialogDescription>
                  This removes the imported records from this browser. The
                  original CSV file on your computer will not be affected.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={onClear}>
                  Remove dataset
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-x-6 gap-y-3 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="size-4" />
            {formatBytes(metadata.fileSize)}
          </div>
          <div className="flex items-center gap-2">
            <CalendarClock className="size-4" />
            Imported {new Date(metadata.importedAt).toLocaleString("id-ID")}
          </div>
          <div className="flex items-center gap-2">
            <Database className="size-4" />
            {numberFormatter.format(metadata.sourceRecordCount)} source records
          </div>
        </CardContent>
      </Card>

      <section className="grid gap-4 sm:grid-cols-3">
        {cards.map((item) => {
          const Icon = item.icon;

          return (
            <Card key={item.title}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{item.title}</CardTitle>
                <Icon className="size-4 text-muted-foreground" />
              </CardHeader>
              <CardContent className="space-y-1">
                <p className="text-2xl font-semibold tabular-nums">{item.value}</p>
                <p className="text-xs text-muted-foreground">{item.description}</p>
              </CardContent>
            </Card>
          );
        })}
      </section>
    </div>
  );
}
