"use client";

import { useState, useCallback } from "react";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { AnalysisResult, AnalysisType } from "@/lib/types";

export default function Home() {
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = useCallback(async (type: AnalysisType) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          modelId: "default-model",
          analysisType: type,
          sensitiveAttributes: ["gender", "age_group", "region"],
          options: {
            modules: ["auto-doc", "viz"],
            generateSQL: true,
            generatePipelineUpdates: true,
          },
        }),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error ?? "Analysis failed");
      }

      const data = await response.json();
      setResult(data.result);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  return (
    <DashboardLayout
      onAnalyze={handleAnalyze}
      result={result}
      loading={loading}
      error={error}
    />
  );
}
