import { Settings2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export function BenchmarkPage() {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold tracking-tight">Benchmark</h1>
        <p className="text-sm text-muted-foreground">
          Configure incremental insertion and compare the six traversal combinations.
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-2">
            <CardTitle>Experiment configuration</CardTitle>
            <Badge variant="secondary">Not configured</Badge>
          </div>
          <CardDescription>
            Benchmark controls will be connected to the C++ API after dataset management is ready.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center gap-3 rounded-md border border-dashed p-10 text-center">
          <div className="flex size-12 items-center justify-center rounded-lg bg-muted">
            <Settings2 className="size-6 text-muted-foreground" />
          </div>
          <div className="space-y-1">
            <p className="font-medium">Benchmark is not ready</p>
            <p className="max-w-md text-sm text-muted-foreground">
              The next stage will add batch size, warm-up runs, sample runs, method selection, and progress reporting.
            </p>
          </div>
          <Button disabled>Start benchmark</Button>
        </CardContent>
      </Card>
    </div>
  );
}
