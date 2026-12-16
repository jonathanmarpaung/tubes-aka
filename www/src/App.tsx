import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AppShell } from "@/app/app-shell";
import { OverviewPage } from "@/pages/overview-page";
import { DatasetPage } from "@/pages/dataset-page";
import { BenchmarkPage } from "@/pages/benchmark-page";
import { ResultsPage } from "@/pages/results-page";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppShell />}>
          <Route index element={<Navigate to="/overview" replace />} />
          <Route path="overview" element={<OverviewPage />} />
          <Route path="dataset" element={<DatasetPage />} />
          <Route path="benchmark" element={<BenchmarkPage />} />
          <Route path="results" element={<ResultsPage />} />
          <Route path="*" element={<Navigate to="/overview" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
