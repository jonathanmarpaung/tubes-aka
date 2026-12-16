import { Activity, Binary, Database, Server } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const summaries = [
  {
    title: "API Server",
    value: "Not checked",
    description: "Connection status will appear here.",
    icon: Server,
    badge: "Not connected",
  },
  {
    title: "Binary Search Tree",
    value: "Not created",
    description: "The server-side tree state will appear here.",
    icon: Binary,
    badge: "Not ready",
  },
  {
    title: "Local Dataset",
    value: "No dataset",
    description: "CSV records stored in this browser.",
    icon: Database,
    badge: "Empty",
  },
  {
    title: "Latest Benchmark",
    value: "No measurements",
    description: "Your latest traversal results will appear here.",
    icon: Activity,
    badge: "Not started",
  },
];

export function OverviewPage() {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold tracking-tight">Overview</h1>
        <p className="text-sm text-muted-foreground">
          Monitor the dataset, BST server, and traversal benchmark from one place.
        </p>
      </div>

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
                <div className="text-xl font-semibold">{item.value}</div>
                <p className="text-xs text-muted-foreground">{item.description}</p>
                <Badge variant="secondary">{item.badge}</Badge>
              </CardContent>
            </Card>
          );
        })}
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Getting started</CardTitle>
          <CardDescription>
            Follow these steps to prepare a traversal benchmark.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ol className="grid gap-4 md:grid-cols-3">
            <li className="space-y-1">
              <p className="text-sm font-medium">1. Prepare dataset</p>
              <p className="text-sm text-muted-foreground">
                Import and validate the village population CSV file.
              </p>
            </li>
            <li className="space-y-1">
              <p className="text-sm font-medium">2. Configure benchmark</p>
              <p className="text-sm text-muted-foreground">
                Choose insertion batch size, traversal methods, and sample count.
              </p>
            </li>
            <li className="space-y-1">
              <p className="text-sm font-medium">3. Analyze results</p>
              <p className="text-sm text-muted-foreground">
                Compare iterative and recursive traversal measurements.
              </p>
            </li>
          </ol>
        </CardContent>
      </Card>
    </div>
  );
}
