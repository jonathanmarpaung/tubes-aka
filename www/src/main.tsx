import React from "react";
import ReactDOM from "react-dom/client";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SystemProvider } from "@/features/system/system-context";
import { DatasetProvider } from "@/features/dataset/hooks/use-dataset.tsx";
import { BenchmarkProvider } from "@/features/benchmark/benchmark-context";
import App from "./App";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <TooltipProvider>
      <SystemProvider>
        <DatasetProvider>
          <BenchmarkProvider>
            <App />
          </BenchmarkProvider>
        </DatasetProvider>
      </SystemProvider>
    </TooltipProvider>
  </React.StrictMode>,
);
