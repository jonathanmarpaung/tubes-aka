import { useEffect, useMemo, useState } from "react";
import { Activity, AlertTriangle, LoaderCircle, Play, Square } from "lucide-react";
import { Link } from "react-router-dom";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useBenchmark } from "@/features/benchmark/benchmark-context";
import { BENCHMARK_METHODS, BENCHMARK_ORDERS, type BenchmarkConfig, type BenchmarkMethod, type BenchmarkOrder } from "@/features/benchmark/benchmark.types";
import { useDataset } from "@/features/dataset/hooks/use-dataset";
import { useSystem } from "@/features/system/system-context";
import { numberFormatter } from "@/lib/format";

const batchSizes = [50, 100, 250, 500, 1_000];
const methodLabels: Record<BenchmarkMethod, string> = {
  iterative: "Iterative",
  recursive: "Recursive",
};
const orderLabels: Record<BenchmarkOrder, string> = {
  preorder: "Preorder",
  inorder: "Inorder",
  postorder: "Postorder",
};

const initialConfig: BenchmarkConfig = {
  batchSize: 100,
  warmupRuns: 1,
  sampleRuns: 5,
  methods: [...BENCHMARK_METHODS],
  orders: [...BENCHMARK_ORDERS],
};

export function BenchmarkPage() {
  const { dataset, isLoading: isDatasetLoading } = useDataset();
  const { isChecking, isConnected, isTreeReady, nodeCount, error: systemError } = useSystem();
  const { latestRun, isRunning, progress, error, startBenchmark, cancelBenchmark } = useBenchmark();
  const [config, setConfig] = useState<BenchmarkConfig>(initialConfig);
  const [duplicateAcknowledged, setDuplicateAcknowledged] = useState(false);

  const totalBatches = useMemo(
    () => dataset ? Math.ceil(dataset.records.length / config.batchSize) : 0,
    [dataset, config.batchSize],
  );
  const totalMeasuredSamples = totalBatches * config.methods.length * config.orders.length * config.sampleRuns;
  const totalTraversalRequests = totalBatches * config.methods.length * config.orders.length * (config.warmupRuns + config.sampleRuns);
  const hasDuplicatePopulationKeys = (dataset?.metadata.duplicatePopulationCount ?? 0) > 0;
  const configIsValid =
    config.methods.length > 0 &&
    config.orders.length > 0 &&
    Number.isInteger(config.warmupRuns) && config.warmupRuns >= 0 && config.warmupRuns <= 10 &&
    Number.isInteger(config.sampleRuns) && config.sampleRuns >= 1 && config.sampleRuns <= 30;
  const canStart = Boolean(
    dataset && !isDatasetLoading && !isChecking && isConnected && !systemError && !isRunning &&
    configIsValid && (!hasDuplicatePopulationKeys || duplicateAcknowledged),
  );

  useEffect(() => {
    setDuplicateAcknowledged(false);
  }, [dataset?.metadata.importedAt]);

  function toggleMethod(method: BenchmarkMethod, checked: boolean) {
    setConfig((current) => ({
      ...current,
      methods: checked
        ? [...current.methods, method]
        : current.methods.filter((item) => item !== method),
    }));
  }

  function toggleOrder(order: BenchmarkOrder, checked: boolean) {
    setConfig((current) => ({
      ...current,
      orders: checked
        ? [...current.orders, order]
        : current.orders.filter((item) => item !== order),
    }));
  }

  async function handleStart() {
    if (!dataset || !canStart) return;
    await startBenchmark(dataset, config);
  }

  const progressValue = progress && progress.totalRecords > 0
    ? (progress.processedRecords / progress.totalRecords) * 100
    : 0;

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-semibold tracking-tight">Benchmark</h1>
          {isRunning && <Badge>Running</Badge>}
        </div>
        <p className="text-sm text-muted-foreground">
          Insert the local dataset incrementally, then measure the selected traversal methods on each tree size.
        </p>
      </div>

      {!isConnected && (
        <Alert variant="destructive">
          <AlertTriangle className="size-4" />
          <AlertTitle>API server is not connected</AlertTitle>
          <AlertDescription>
            Start the C++ server and verify <code>VITE_API_BASE_URL</code> before running an experiment.
          </AlertDescription>
        </Alert>
      )}

      {!dataset && !isDatasetLoading && (
        <Alert>
          <AlertTriangle className="size-4" />
          <AlertTitle>Dataset is required</AlertTitle>
          <AlertDescription>
            Import a valid CSV file on the <Link className="font-medium underline underline-offset-4" to="/dataset">Dataset page</Link> before configuring the benchmark.
          </AlertDescription>
        </Alert>
      )}

      {hasDuplicatePopulationKeys && (
        <Alert>
          <AlertTriangle className="size-4" />
          <AlertTitle>Duplicate population keys detected</AlertTitle>
          <AlertDescription>
            The dataset contains {numberFormatter.format(dataset?.metadata.duplicatePopulationCount ?? 0)} additional record(s) with an already-used population key. The core BST decides how equal keys are handled. Check that behavior before interpreting node counts.
            <label className="mt-3 flex items-start gap-2 text-sm text-foreground">
              <Checkbox checked={duplicateAcknowledged} onCheckedChange={(checked) => setDuplicateAcknowledged(checked === true)} />
              <span>I understand that duplicate-key behavior is defined by the BST core.</span>
            </label>
          </AlertDescription>
        </Alert>
      )}

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <Card>
          <CardHeader>
            <CardTitle>Experiment configuration</CardTitle>
            <CardDescription>
              The client uses only the existing C++ endpoints. Each CSV record is inserted with its own POST request; each warm-up and sample uses one GET measurement request.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <label className="text-sm font-medium" htmlFor="batch-size">Records per checkpoint</label>
                <Select value={String(config.batchSize)} onValueChange={(value) => setConfig((current) => ({ ...current, batchSize: Number(value) }))}>
                  <SelectTrigger id="batch-size"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {batchSizes.map((size) => <SelectItem key={size} value={String(size)}>{numberFormatter.format(size)} records</SelectItem>)}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">Each record still uses an individual POST request.</p>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium" htmlFor="warmup-runs">Warm-up runs</label>
                <Input id="warmup-runs" type="number" min={0} max={10} value={config.warmupRuns} onChange={(event) => setConfig((current) => ({ ...current, warmupRuns: Number(event.target.value) }))} />
                <p className="text-xs text-muted-foreground">0–10 runs before sampling.</p>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium" htmlFor="sample-runs">Measurement runs</label>
                <Input id="sample-runs" type="number" min={1} max={30} value={config.sampleRuns} onChange={(event) => setConfig((current) => ({ ...current, sampleRuns: Number(event.target.value) }))} />
                <p className="text-xs text-muted-foreground">1–30 measured samples per combination.</p>
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-3">
                <div>
                  <p className="text-sm font-medium">Traversal methods</p>
                  <p className="text-xs text-muted-foreground">Choose one or both implementations.</p>
                </div>
                {BENCHMARK_METHODS.map((method) => (
                  <label key={method} className="flex items-center gap-2 text-sm">
                    <Checkbox checked={config.methods.includes(method)} onCheckedChange={(checked) => toggleMethod(method, checked === true)} />
                    {methodLabels[method]}
                  </label>
                ))}
              </div>

              <div className="space-y-3">
                <div>
                  <p className="text-sm font-medium">Traversal orders</p>
                  <p className="text-xs text-muted-foreground">Select which traversal orders to compare.</p>
                </div>
                {BENCHMARK_ORDERS.map((order) => (
                  <label key={order} className="flex items-center gap-2 text-sm">
                    <Checkbox checked={config.orders.includes(order)} onCheckedChange={(checked) => toggleOrder(order, checked === true)} />
                    {orderLabels[order]}
                  </label>
                ))}
              </div>
            </div>

            {!configIsValid && (
              <p className="text-sm text-destructive">Pilih minimal satu method dan satu order. Warm-up harus 0–10 dan measurement 1–30.</p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
              <p className="max-w-xl text-xs text-muted-foreground">
                Starting a new experiment destroys the current server-side tree, creates a fresh tree, and rebuilds it from the beginning of the local dataset.
              </p>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button disabled={!canStart}>
                    <Play className="mr-2 size-4" /> Start benchmark
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Start a new benchmark?</AlertDialogTitle>
                    <AlertDialogDescription>
                      The current server-side BST will be destroyed if it exists. The application will rebuild the tree from {numberFormatter.format(dataset?.records.length ?? 0)} local records. Every record uses its own POST request. The application will then measure {config.methods.length * config.orders.length} traversal combination(s) at each checkpoint of {numberFormatter.format(config.batchSize)} records.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={() => void handleStart()}>Start experiment</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Experiment summary</CardTitle>
              <CardDescription>Current settings and server state.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-center justify-between gap-3"><span className="text-muted-foreground">Dataset records</span><span className="font-medium tabular-nums">{numberFormatter.format(dataset?.records.length ?? 0)}</span></div>
              <div className="flex items-center justify-between gap-3"><span className="text-muted-foreground">Checkpoints</span><span className="font-medium tabular-nums">{numberFormatter.format(totalBatches)}</span></div>
              <div className="flex items-center justify-between gap-3"><span className="text-muted-foreground">Combinations</span><span className="font-medium tabular-nums">{config.methods.length * config.orders.length}</span></div>
              <div className="flex items-center justify-between gap-3"><span className="text-muted-foreground">Measured samples</span><span className="font-medium tabular-nums">{numberFormatter.format(totalMeasuredSamples)}</span></div>
              <div className="flex items-center justify-between gap-3"><span className="text-muted-foreground">Insertion requests</span><span className="font-medium tabular-nums">{numberFormatter.format(dataset?.records.length ?? 0)}</span></div>
              <div className="flex items-center justify-between gap-3"><span className="text-muted-foreground">Traversal requests</span><span className="font-medium tabular-nums">{numberFormatter.format(totalTraversalRequests)}</span></div>
              <p className="border-t pt-3 text-xs text-muted-foreground">Requests are sent sequentially using the existing API. No batch endpoint is required.</p>
              <div className="flex items-center justify-between gap-3"><span className="text-muted-foreground">Current server nodes</span><span className="font-medium tabular-nums">{nodeCount === null ? "—" : numberFormatter.format(nodeCount)}</span></div>
              <div className="flex items-center justify-between gap-3"><span className="text-muted-foreground">Tree status</span><Badge variant={isTreeReady ? "default" : "secondary"}>{isTreeReady ? "Ready" : "Not ready"}</Badge></div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Measurement policy</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-muted-foreground">
              <p>Insertion and HTTP transfer are excluded from traversal timing.</p>
              <p>Warm-up and sample measurements are separate GET requests to the existing /measure/:method/:order endpoint. Warm-up results are discarded.</p>
              <p>Median, mean, minimum, and maximum are calculated from server-measured nanoseconds.</p>
              <p>Traversal functions must not print output or perform I/O during measurement.</p>
              <p>A highly unbalanced BST can create deep recursive calls and exhaust the stack.</p>
            </CardContent>
          </Card>
        </div>
      </div>

      {(isRunning || progress || error) && (
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                <CardTitle>Execution progress</CardTitle>
                <CardDescription>{progress?.message ?? error ?? "No active benchmark."}</CardDescription>
              </div>
              {isRunning ? (
                <Button variant="outline" size="sm" onClick={cancelBenchmark}>
                  <Square className="mr-2 size-3" /> Request stop
                </Button>
              ) : latestRun?.status === "completed" ? (
                <Badge variant="secondary">Completed</Badge>
              ) : latestRun?.status === "cancelled" ? (
                <Badge variant="outline">Cancelled</Badge>
              ) : latestRun?.status === "interrupted" ? (
                <Badge variant="destructive">Interrupted</Badge>
              ) : null}
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Records processed</span>
              <span className="font-medium tabular-nums">{numberFormatter.format(progress?.processedRecords ?? latestRun?.processedRecords ?? 0)} / {numberFormatter.format(progress?.totalRecords ?? latestRun?.totalRecords ?? 0)}</span>
            </div>
            <Progress value={progressValue} />
            {progress?.measurement && (
              <div className="space-y-2 pt-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                  <span className="text-muted-foreground">Traversal requests</span>
                  <span className="font-medium tabular-nums">{numberFormatter.format(progress.measurement.completed)} / {numberFormatter.format(progress.measurement.total)}</span>
                </div>
                <Progress value={progress.measurement.total > 0 ? (progress.measurement.completed / progress.measurement.total) * 100 : 0} />
                <p className="text-xs text-muted-foreground">{progress.measurement.label}</p>
              </div>
            )}
            <div className="flex flex-wrap justify-between gap-2 text-xs text-muted-foreground">
              <span>Checkpoint {numberFormatter.format(progress?.currentBatch ?? 0)} of {numberFormatter.format(progress?.totalBatches ?? totalBatches)}</span>
              <span>{progress?.nodeCount === null || progress?.nodeCount === undefined ? "Node count pending" : `${numberFormatter.format(progress.nodeCount)} nodes measured`}</span>
            </div>
            {isRunning && (
              <div className="space-y-1">
                <p className="flex items-center gap-2 text-xs text-muted-foreground"><LoaderCircle className="size-3 animate-spin" /> Keep this tab open while the server is processing the experiment.</p>
                <p className="text-xs text-muted-foreground">Request stop prevents later batches from starting. A C++ request already executing may finish before the server becomes available again.</p>
              </div>
            )}
            {!isRunning && latestRun?.checkpoints.length ? (
              <p className="text-sm text-muted-foreground">{numberFormatter.format(latestRun.checkpoints.length)} checkpoint(s) have been saved. <Link to="/results" className="font-medium text-foreground underline underline-offset-4">Open results</Link>.</p>
            ) : null}
          </CardContent>
        </Card>
      )}

      {latestRun && !isRunning && latestRun.status !== "completed" && latestRun.error && (
        <Alert variant="destructive">
          <AlertTriangle className="size-4" />
          <AlertTitle>Experiment did not finish</AlertTitle>
          <AlertDescription>{latestRun.error} The current tree may contain a partial dataset. Start a new experiment to rebuild it before continuing.</AlertDescription>
        </Alert>
      )}

      {latestRun?.status === "completed" && !isRunning && (
        <Alert>
          <Activity className="size-4" />
          <AlertTitle>Benchmark completed</AlertTitle>
          <AlertDescription>
            {numberFormatter.format(latestRun.checkpoints.length)} checkpoints are saved locally. <Link to="/results" className="font-medium underline underline-offset-4">Review the results</Link>.
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}
