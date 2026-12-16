import { ChartNoAxesCombined } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export function ResultsPage() {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold tracking-tight">Results</h1>
        <p className="text-sm text-muted-foreground">
          Review traversal timings and compare performance as the tree grows.
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-2">
            <CardTitle>Benchmark results</CardTitle>
            <Badge variant="secondary">No results</Badge>
          </div>
          <CardDescription>
            Measurement charts, comparison tables, and export actions will appear here.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex min-h-64 flex-col items-center justify-center gap-3 rounded-md border border-dashed p-10 text-center">
          <div className="flex size-12 items-center justify-center rounded-lg bg-muted">
            <ChartNoAxesCombined className="size-6 text-muted-foreground" />
          </div>
          <div className="space-y-1">
            <p className="font-medium">No benchmark data yet</p>
            <p className="max-w-md text-sm text-muted-foreground">
              Run an experiment first. Results will be grouped by traversal order and insertion checkpoint.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
