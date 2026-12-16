import { useState } from "react";
import { Activity, AlertCircle, Binary, CheckCircle2, Database, RefreshCw, Server } from "lucide-react";
import { Link } from "react-router-dom";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useBenchmark } from "@/features/benchmark/benchmark-context";
import { useDataset } from "@/features/dataset/hooks/use-dataset";
import { useSystem } from "@/features/system/system-context";
import { createTree, destroyTree } from "@/services/bst-api";
import { getApiBaseUrl } from "@/services/api-client";
import { formatDateTime, numberFormatter } from "@/lib/format";

export function OverviewPage() {
  const { dataset, isLoading: isDatasetLoading } = useDataset();
  const { latestRun, isRunning: isBenchmarkRunning } = useBenchmark();
  const system = useSystem();
  const [isOperating, setIsOperating] = useState(false);
  const [operationError, setOperationError] = useState<string | null>(null);

  async function handleCreateTree() {
    setIsOperating(true);
    setOperationError(null);
    try {
      await createTree();
      await system.refresh();
    } catch (cause) {
      setOperationError(cause instanceof Error ? cause.message : "Gagal membuat BST.");
    } finally {
      setIsOperating(false);
    }
  }

  async function handleDestroyTree() {
    setIsOperating(true);
    setOperationError(null);
    try {
      await destroyTree();
      await system.refresh();
    } catch (cause) {
      setOperationError(cause instanceof Error ? cause.message : "Gagal menghapus BST.");
    } finally {
      setIsOperating(false);
    }
  }

  const summaries = [
    {
      title: "API server",
      value: system.isChecking ? "Checking…" : system.isConnected ? "Connected" : "Disconnected",
      description: system.isConnected ? getApiBaseUrl() : "Check the C++ server and proxy configuration.",
      icon: Server,
      badge: system.isConnected ? "Online" : "Offline",
      variant: system.isConnected ? "default" as const : "destructive" as const,
    },
    {
      title: "Binary search tree",
      value: system.isTreeReady ? "Ready" : "Not created",
      description: system.nodeCount === null ? "Node count unavailable." : `${numberFormatter.format(system.nodeCount)} nodes on server.`,
      icon: Binary,
      badge: system.isTreeReady ? "Ready" : "Not ready",
      variant: system.isTreeReady ? "default" as const : "secondary" as const,
    },
    {
      title: "Local dataset",
      value: isDatasetLoading ? "Loading…" : dataset ? numberFormatter.format(dataset.records.length) : "No dataset",
      description: dataset?.metadata.fileName ?? "Import a CSV file to get started.",
      icon: Database,
      badge: dataset ? "Stored locally" : "Empty",
      variant: "secondary" as const,
    },
    {
      title: "Latest benchmark",
      value: latestRun ? `${numberFormatter.format(latestRun.checkpoints.length)} checkpoints` : "No results",
      description: latestRun ? `${latestRun.status} · ${formatDateTime(latestRun.startedAt)}` : "No measurements saved yet.",
      icon: Activity,
      badge: latestRun?.status ?? "Not started",
      variant: latestRun?.status === "completed" ? "default" as const : "secondary" as const,
    },
  ];

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight">Overview</h1>
          <p className="text-sm text-muted-foreground">Monitor the dataset, BST server, and traversal experiments.</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => void system.refresh()} disabled={system.isChecking || isOperating || isBenchmarkRunning}>
          <RefreshCw className={`mr-2 size-4 ${system.isChecking ? "animate-spin" : ""}`} /> Refresh status
        </Button>
      </div>

      {(system.error || operationError) && (
        <Alert variant="destructive">
          <AlertCircle className="size-4" />
          <AlertTitle>System issue</AlertTitle>
          <AlertDescription>{operationError ?? system.error}</AlertDescription>
        </Alert>
      )}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summaries.map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.title}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{item.title}</CardTitle>
                <Icon className="size-4 text-muted-foreground" />
              </CardHeader>
              <CardContent className="space-y-2">
                <p className="text-xl font-semibold">{item.value}</p>
                <p className="truncate text-xs text-muted-foreground" title={item.description}>{item.description}</p>
                <Badge variant={item.variant}>{item.badge}</Badge>
              </CardContent>
            </Card>
          );
        })}
      </section>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <Card>
          <CardHeader>
            <CardTitle>BST server controls</CardTitle>
            <CardDescription>Manage the server-side tree. The benchmark runner creates a fresh tree automatically before each experiment.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm font-medium">
                {system.isTreeReady ? <CheckCircle2 className="size-4 text-muted-foreground" /> : <Binary className="size-4 text-muted-foreground" />}
                {system.isTreeReady ? "BST is ready" : "BST is not initialized"}
              </div>
              <p className="text-sm text-muted-foreground">
                {system.isTreeReady
                  ? `${numberFormatter.format(system.nodeCount ?? 0)} node(s) currently stored in the server.`
                  : "Create an empty tree or start a benchmark to initialize it."}
              </p>
            </div>
            {isBenchmarkRunning ? (
              <Badge variant="secondary">Locked during benchmark</Badge>
            ) : system.isTreeReady ? (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" disabled={!system.isConnected || isOperating || system.isChecking || isBenchmarkRunning || Boolean(system.error)}>Destroy tree</Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Destroy the current BST?</AlertDialogTitle>
                    <AlertDialogDescription>This permanently clears the current server-side tree. The local CSV dataset and saved benchmark results will not be deleted.</AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={() => void handleDestroyTree()}>Destroy tree</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            ) : (
              <Button onClick={() => void handleCreateTree()} disabled={!system.isConnected || isOperating || system.isChecking || isBenchmarkRunning || Boolean(system.error)}>Create empty BST</Button>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Latest experiment</CardTitle>
            <CardDescription>Most recently saved run.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {latestRun ? (
              <>
                <div className="flex items-center justify-between gap-2"><span className="text-sm text-muted-foreground">Status</span><Badge variant={latestRun.status === "completed" ? "default" : "secondary"}>{latestRun.status}</Badge></div>
                <div className="flex items-center justify-between gap-2"><span className="text-sm text-muted-foreground">Processed</span><span className="text-sm font-medium tabular-nums">{numberFormatter.format(latestRun.processedRecords)} / {numberFormatter.format(latestRun.totalRecords)}</span></div>
                <Button asChild variant="outline" className="w-full"><Link to="/results">View results</Link></Button>
              </>
            ) : (
              <p className="text-sm text-muted-foreground">No benchmark has been run yet.</p>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Getting started</CardTitle>
          <CardDescription>Prepare the data, connect the server, and run your first traversal comparison.</CardDescription>
        </CardHeader>
        <CardContent>
          <ol className="grid gap-5 md:grid-cols-3">
            <li className="space-y-2">
              <div className="flex items-center gap-2"><Badge variant="outline">01</Badge><p className="text-sm font-medium">Prepare dataset</p></div>
              <p className="text-sm text-muted-foreground">Import and validate the village population CSV. Data remains in this browser.</p>
              <Button asChild variant="link" className="h-auto p-0"><Link to="/dataset">Open dataset</Link></Button>
            </li>
            <li className="space-y-2">
              <div className="flex items-center gap-2"><Badge variant="outline">02</Badge><p className="text-sm font-medium">Configure benchmark</p></div>
              <p className="text-sm text-muted-foreground">Choose the batch size, warm-up count, sample count, methods, and traversal orders.</p>
              <Button asChild variant="link" className="h-auto p-0"><Link to="/benchmark">Configure experiment</Link></Button>
            </li>
            <li className="space-y-2">
              <div className="flex items-center gap-2"><Badge variant="outline">03</Badge><p className="text-sm font-medium">Analyze results</p></div>
              <p className="text-sm text-muted-foreground">Inspect growth curves, median timings, descriptive statistics, and exported data.</p>
              <Button asChild variant="link" className="h-auto p-0"><Link to="/results">Open results</Link></Button>
            </li>
          </ol>
        </CardContent>
      </Card>
    </div>
  );
}
