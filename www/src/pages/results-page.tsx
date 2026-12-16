import { useMemo, useState } from "react";
import { ChartNoAxesCombined, Download, FileJson, Table2 } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useBenchmark } from "@/features/benchmark/benchmark-context";
import { formatDuration, findMetric, getSelectedOrders } from "@/features/benchmark/benchmark-utils";
import type { BenchmarkMethod, BenchmarkOrder } from "@/features/benchmark/benchmark.types";
import { downloadTextFile, escapeCsv, formatDateTime, numberFormatter } from "@/lib/format";
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";

const methodLabels: Record<BenchmarkMethod, string> = {
  iterative: "Iterative",
  recursive: "Recursive",
};
const orderLabels: Record<BenchmarkOrder, string> = {
  preorder: "Preorder",
  inorder: "Inorder",
  postorder: "Postorder",
};

const chartColors = {
  iterative: "#0072B2",
  recursive: "#D55E00",
} as const;

const chartConfig = {
  iterative: { label: "Iterative", color: chartColors.iterative },
  recursive: { label: "Recursive", color: chartColors.recursive },
} satisfies ChartConfig;

export function ResultsPage() {
  const { latestRun, isLoading } = useBenchmark();
  const initialOrder = latestRun?.config.orders[0] ?? "inorder";
  const [selectedOrder, setSelectedOrder] = useState<BenchmarkOrder>(initialOrder);

  const activeOrder = latestRun
    ? getSelectedOrders(latestRun.config.orders, selectedOrder)
    : "inorder";

  const chartData = useMemo(() => {
    if (!latestRun) return [];

    return latestRun.checkpoints.map((checkpoint) => {
      const iterative = findMetric(checkpoint.measurements, "iterative", activeOrder);
      const recursive = findMetric(checkpoint.measurements, "recursive", activeOrder);

      return {
        records: checkpoint.processedRecords,
        nodeCount: checkpoint.nodeCount,
        iterative: iterative ? iterative.medianNs / 1_000 : null,
        recursive: recursive ? recursive.medianNs / 1_000 : null,
      };
    });
  }, [latestRun, activeOrder]);

  const tableRows = useMemo(() => {
    if (!latestRun) return [];

    return latestRun.checkpoints.flatMap((checkpoint) =>
      checkpoint.measurements
        .filter((measurement) => measurement.order === activeOrder)
        .map((measurement) => ({
          checkpoint,
          measurement,
        })),
    );
  }, [latestRun, activeOrder]);

  const latestCheckpoint = latestRun?.checkpoints[latestRun.checkpoints.length - 1];
  const iterativeLatest = latestCheckpoint
    ? findMetric(latestCheckpoint.measurements, "iterative", activeOrder)
    : undefined;
  const recursiveLatest = latestCheckpoint
    ? findMetric(latestCheckpoint.measurements, "recursive", activeOrder)
    : undefined;
  const hasComparison = Boolean(iterativeLatest && recursiveLatest);
  const fasterMethod = hasComparison
    ? iterativeLatest!.medianNs === recursiveLatest!.medianNs
      ? "same"
      : iterativeLatest!.medianNs < recursiveLatest!.medianNs
        ? "iterative"
        : "recursive"
    : null;
  const medianRatio = hasComparison
    ? Math.max(iterativeLatest!.medianNs, recursiveLatest!.medianNs) /
      Math.max(Math.min(iterativeLatest!.medianNs, recursiveLatest!.medianNs), Number.EPSILON)
    : null;

  function exportCsv() {
    if (!latestRun) return;

    const header = [
      "processed_records", "node_count", "method", "order",
      "min_ns", "median_ns", "mean_ns", "max_ns", "samples_ns",
    ];
    const rows = latestRun.checkpoints.flatMap((checkpoint) =>
      checkpoint.measurements.map((measurement) => [
        checkpoint.processedRecords,
        checkpoint.nodeCount,
        measurement.method,
        measurement.order,
        measurement.minNs,
        measurement.medianNs,
        measurement.meanNs,
        measurement.maxNs,
        measurement.samplesNs.join(";"),
      ]),
    );

    const csv = [header, ...rows]
      .map((row) => row.map(escapeCsv).join(","))
      .join("\r\n");
    downloadTextFile(`bst-benchmark-${latestRun.id}.csv`, csv, "text/csv;charset=utf-8");
  }

  function exportJson() {
    if (!latestRun) return;
    downloadTextFile(
      `bst-benchmark-${latestRun.id}.json`,
      JSON.stringify(latestRun, null, 2),
      "application/json;charset=utf-8",
    );
  }

  if (isLoading) {
    return (
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-4">
        <h1 className="text-2xl font-semibold tracking-tight">Results</h1>
        <Card><CardContent className="py-10 text-center text-sm text-muted-foreground">Loading saved benchmark results...</CardContent></Card>
      </div>
    );
  }

  if (!latestRun || latestRun.checkpoints.length === 0) {
    const hasActiveOrFailedRun = Boolean(latestRun);

    return (
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight">Results</h1>
          <p className="text-sm text-muted-foreground">Review traversal timings and compare performance as the tree grows.</p>
        </div>
        {latestRun?.status === "running" ? (
          <Alert>
            <AlertTitle>Benchmark is in progress</AlertTitle>
            <AlertDescription>The first completed checkpoint has not been saved yet. Current measurements will appear here once the first batch finishes.</AlertDescription>
          </Alert>
        ) : latestRun?.error ? (
          <Alert variant="destructive">
            <AlertTitle>Benchmark did not produce a checkpoint</AlertTitle>
            <AlertDescription>{latestRun.error}</AlertDescription>
          </Alert>
        ) : null}
        <Card>
          <CardContent className="flex min-h-72 flex-col items-center justify-center gap-3 p-8 text-center">
            <div className="flex size-12 items-center justify-center rounded-lg bg-muted"><ChartNoAxesCombined className="size-6 text-muted-foreground" /></div>
            <div className="space-y-1">
              <p className="font-medium">{hasActiveOrFailedRun ? "No completed measurements yet" : "No benchmark measurements yet"}</p>
              <p className="max-w-md text-sm text-muted-foreground">{hasActiveOrFailedRun ? "Completed checkpoints will be displayed here. Partial runs do not include unfinished measurement batches." : "Import a CSV dataset, configure the benchmark, and run an experiment. Results will be saved in this browser."}</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const statusLabel = latestRun.status === "completed"
    ? "Completed"
    : latestRun.status === "running"
      ? "Running"
      : latestRun.status === "cancelled"
        ? "Cancelled"
        : "Interrupted";

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight">Results</h1>
            <Badge variant={latestRun.status === "completed" ? "default" : "secondary"}>{statusLabel}</Badge>
          </div>
          <p className="text-sm text-muted-foreground">{latestRun.fileName} · Started {formatDateTime(latestRun.startedAt)}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={exportCsv}><Download className="mr-2 size-4" /> Export CSV</Button>
          <Button variant="outline" onClick={exportJson}><FileJson className="mr-2 size-4" /> Export JSON</Button>
        </div>
      </div>

      {latestRun.status !== "completed" && (
        <Alert variant={latestRun.status === "interrupted" ? "destructive" : "default"}>
          <AlertTitle>Partial benchmark results</AlertTitle>
          <AlertDescription>
            This run did not complete all records. The measurements shown below are valid for completed checkpoints only.
            {latestRun.error ? ` ${latestRun.error}` : ""}
          </AlertDescription>
        </Alert>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardHeader className="pb-2"><CardDescription>Checkpoints</CardDescription><CardTitle className="text-2xl tabular-nums">{numberFormatter.format(latestRun.checkpoints.length)}</CardTitle></CardHeader>
          <CardContent><p className="text-xs text-muted-foreground">Completed tree sizes</p></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardDescription>Processed records</CardDescription><CardTitle className="text-2xl tabular-nums">{numberFormatter.format(latestRun.processedRecords)}</CardTitle></CardHeader>
          <CardContent><p className="text-xs text-muted-foreground">Of {numberFormatter.format(latestRun.totalRecords)} valid dataset records</p></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardDescription>Final BST nodes</CardDescription><CardTitle className="text-2xl tabular-nums">{numberFormatter.format(latestCheckpoint?.nodeCount ?? 0)}</CardTitle></CardHeader>
          <CardContent><p className="text-xs text-muted-foreground">Reported by the C++ server</p></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardDescription>Latest comparison</CardDescription><CardTitle className="text-2xl">{fasterMethod === "same" ? "Tie" : fasterMethod ? methodLabels[fasterMethod] : "—"}</CardTitle></CardHeader>
          <CardContent><p className="text-xs text-muted-foreground">{hasComparison && fasterMethod !== "same" ? `Median ratio ${medianRatio?.toFixed(2)}× · ${orderLabels[activeOrder]}` : `Median comparison · ${orderLabels[activeOrder]}`}</p></CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <CardTitle>Traversal performance</CardTitle>
            <CardDescription>Median server-measured duration at each insertion checkpoint. Values are displayed in microseconds.</CardDescription>
          </div>
          <Select value={activeOrder} onValueChange={(value) => setSelectedOrder(value as BenchmarkOrder)}>
            <SelectTrigger className="w-full sm:w-44"><SelectValue /></SelectTrigger>
            <SelectContent>
              {latestRun.config.orders.map((order) => <SelectItem key={order} value={order}>{orderLabels[order]}</SelectItem>)}
            </SelectContent>
          </Select>
        </CardHeader>
        <CardContent>
          <div className="mb-4 flex flex-wrap items-center gap-x-6 gap-y-3" aria-label="Chart legend">
            {latestRun.config.methods.includes("iterative") && (
              <div className="flex items-center gap-2 text-sm font-semibold">
                <svg aria-hidden="true" viewBox="0 0 44 8" className="h-2 w-11 shrink-0">
                  <line x1="1" y1="4" x2="43" y2="4" stroke={chartColors.iterative} strokeWidth="4" strokeLinecap="round" />
                </svg>
                <span>Iterative</span>
                <span className="text-xs font-normal text-muted-foreground">(solid)</span>
              </div>
            )}
            {latestRun.config.methods.includes("recursive") && (
              <div className="flex items-center gap-2 text-sm font-semibold">
                <svg aria-hidden="true" viewBox="0 0 44 8" className="h-2 w-11 shrink-0">
                  <line x1="1" y1="4" x2="43" y2="4" stroke={chartColors.recursive} strokeWidth="4" strokeDasharray="8 5" strokeLinecap="round" />
                </svg>
                <span>Recursive</span>
                <span className="text-xs font-normal text-muted-foreground">(dashed)</span>
              </div>
            )}
          </div>
          <ChartContainer config={chartConfig} className="h-[360px] w-full">
            <LineChart data={chartData} margin={{ left: 12, right: 12, top: 8 }}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="records" type="number" domain={["dataMin", "dataMax"]} tickLine={false} axisLine={false} tickMargin={8} tickFormatter={(value) => numberFormatter.format(Number(value))} />
              <YAxis tickLine={false} axisLine={false} width={64} tickFormatter={(value) => Number(value).toFixed(1)} />
              <ChartTooltip
                labelFormatter={(value) => `${numberFormatter.format(Number(value))} records`}
                formatter={(value) => `${Number(value).toFixed(2)} µs`}
                content={<ChartTooltipContent />}
              />
              {latestRun.config.methods.includes("iterative") && (
                <Line
                  dataKey="iterative"
                  type="monotone"
                  stroke="var(--color-iterative)"
                  strokeWidth={3.5}
                  dot={false}
                  activeDot={{ r: 6, strokeWidth: 0 }}
                  connectNulls
                />
              )}
              {latestRun.config.methods.includes("recursive") && (
                <Line
                  dataKey="recursive"
                  type="monotone"
                  stroke="var(--color-recursive)"
                  strokeWidth={3.5}
                  strokeDasharray="10 6"
                  dot={false}
                  activeDot={{ r: 6, strokeWidth: 0 }}
                  connectNulls
                />
              )}
            </LineChart>
          </ChartContainer>
          <div className="mt-2 flex flex-wrap justify-between gap-2 text-xs text-muted-foreground">
            <span>Horizontal axis: records inserted</span>
            <span>Tree node count is available in the table below.</span>
          </div>
        </CardContent>
      </Card>

      {hasComparison && (
        <div className="grid gap-4 md:grid-cols-2">
          {(["iterative", "recursive"] as const).map((method) => {
            const metric = method === "iterative" ? iterativeLatest : recursiveLatest;
            const isFaster = fasterMethod === method;
            return (
              <Card key={method}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">{methodLabels[method]} · {orderLabels[activeOrder]}</CardTitle>
                  {isFaster && <Badge variant="secondary">Faster median</Badge>}
                </CardHeader>
                <CardContent className="space-y-1">
                  <p className="text-2xl font-semibold tabular-nums">{formatDuration(metric?.medianNs)}</p>
                  <p className="text-xs text-muted-foreground">Mean {formatDuration(metric?.meanNs)} · Range {formatDuration(metric?.minNs)}–{formatDuration(metric?.maxNs)}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2"><Table2 className="size-4 text-muted-foreground" /><CardTitle>Measurement table</CardTitle></div>
          <CardDescription>One row per method at each checkpoint for the selected traversal order.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-hidden rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Records</TableHead>
                  <TableHead>Nodes</TableHead>
                  <TableHead>Method</TableHead>
                  <TableHead className="text-right">Median</TableHead>
                  <TableHead className="text-right">Mean</TableHead>
                  <TableHead className="text-right">Min</TableHead>
                  <TableHead className="text-right">Max</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {tableRows.map(({ checkpoint, measurement }) => (
                  <TableRow key={`${checkpoint.id}-${measurement.method}-${measurement.order}`}>
                    <TableCell className="tabular-nums">{numberFormatter.format(checkpoint.processedRecords)}</TableCell>
                    <TableCell className="tabular-nums">{numberFormatter.format(checkpoint.nodeCount)}</TableCell>
                    <TableCell className="font-medium">{methodLabels[measurement.method]}</TableCell>
                    <TableCell className="text-right tabular-nums">{formatDuration(measurement.medianNs)}</TableCell>
                    <TableCell className="text-right tabular-nums">{formatDuration(measurement.meanNs)}</TableCell>
                    <TableCell className="text-right tabular-nums">{formatDuration(measurement.minNs)}</TableCell>
                    <TableCell className="text-right tabular-nums">{formatDuration(measurement.maxNs)}</TableCell>
                  </TableRow>
                ))}
                {tableRows.length === 0 && (
                  <TableRow><TableCell colSpan={7} className="h-24 text-center text-muted-foreground">No measurements for this traversal order.</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">Raw samples are included in the exported CSV and JSON files.</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Experiment details</CardTitle></CardHeader>
        <CardContent className="grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
          <div><p className="text-muted-foreground">Batch size</p><p className="font-medium tabular-nums">{numberFormatter.format(latestRun.config.batchSize)}</p></div>
          <div><p className="text-muted-foreground">Warm-up runs</p><p className="font-medium tabular-nums">{latestRun.config.warmupRuns}</p></div>
          <div><p className="text-muted-foreground">Sample runs</p><p className="font-medium tabular-nums">{latestRun.config.sampleRuns}</p></div>
          <div><p className="text-muted-foreground">Completed at</p><p className="font-medium">{formatDateTime(latestRun.completedAt)}</p></div>
        </CardContent>
      </Card>
    </div>
  );
}
