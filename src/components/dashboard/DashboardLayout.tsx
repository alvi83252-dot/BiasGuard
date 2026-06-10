"use client";

import { useState } from "react";
import { AnalysisResult, AnalysisType } from "@/lib/types";
import { SummaryCard } from "./SummaryCard";
import { BiasPanel } from "./BiasPanel";
import { DriftPanel } from "./DriftPanel";
import { AnomalyPanel } from "./AnomalyPanel";
import { MitigationPanel } from "./MitigationPanel";
import { VisualizationPanel } from "./VisualizationPanel";

interface DashboardLayoutProps {
  onAnalyze: (type: AnalysisType) => Promise<void>;
  result: AnalysisResult | null;
  loading: boolean;
  error: string | null;
}

export function DashboardLayout({
  onAnalyze,
  result,
  loading,
  error,
}: DashboardLayoutProps) {
  const [activeTab, setActiveTab] = useState<string>("summary");

  const tabs = [
    { id: "summary", label: "Summary", visible: true },
    { id: "bias", label: "Bias", visible: result?.bias_report != null },
    { id: "drift", label: "Drift", visible: result?.drift_report != null },
    { id: "anomaly", label: "Anomalies", visible: result?.anomaly_report != null },
    { id: "mitigation", label: "Mitigation", visible: (result?.recommended_fixes.length ?? 0) > 0 },
    { id: "visualization", label: "Visualizations", visible: (result?.optional.visualizations?.charts.length ?? 0) > 0 },
  ].filter((t) => t.visible);

  return (
    <div className="flex flex-1 flex-col">
      <header className="border-b border-zinc-200 bg-white px-6 py-4 dark:border-zinc-800 dark:bg-zinc-950">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
              BiasGuard
            </h1>
            <p className="text-sm text-zinc-500">ML Fairness & Drift Monitor</p>
          </div>
          <div className="flex items-center gap-3">
            <QuickActionButton
              label="Bias Check"
              onClick={() => onAnalyze("bias")}
              disabled={loading}
            />
            <QuickActionButton
              label="Drift Check"
              onClick={() => onAnalyze("drift")}
              disabled={loading}
            />
            <QuickActionButton
              label="Full Audit"
              onClick={() => onAnalyze("full_audit")}
              disabled={loading}
              primary
            />
          </div>
        </div>
      </header>

      <div className="flex-1 overflow-auto">
        {error && (
          <div className="mx-6 mt-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-800 dark:bg-red-900/20 dark:text-red-400">
            {error}
          </div>
        )}

        {loading && (
          <div className="flex items-center justify-center py-20">
            <div className="flex flex-col items-center gap-3">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-500 border-t-transparent" />
              <p className="text-sm text-zinc-500">Analyzing model...</p>
            </div>
          </div>
        )}

        {!loading && !result && !error && (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="rounded-full bg-zinc-100 p-4 dark:bg-zinc-800">
              <svg
                className="h-8 w-8 text-zinc-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                />
              </svg>
            </div>
            <h2 className="mt-4 text-lg font-semibold text-zinc-700 dark:text-zinc-300">
              No Analysis Yet
            </h2>
            <p className="mt-1 text-sm text-zinc-500">
              Click &quot;Full Audit&quot; to run a complete model evaluation, or choose a specific check.
            </p>
          </div>
        )}

        {!loading && result && (
          <div className="p-6">
            <div className="mb-6">
              {tabs.length > 1 && (
                <nav className="flex gap-1 border-b border-zinc-200 dark:border-zinc-800">
                  {tabs.map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`px-4 py-2 text-sm font-medium transition-colors ${
                        activeTab === tab.id
                          ? "border-b-2 border-blue-500 text-blue-600"
                          : "text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </nav>
              )}
            </div>

            <div className="space-y-6">
              {(activeTab === "summary" || tabs.length <= 1) && (
                <SummaryCard result={result} />
              )}
              {activeTab === "bias" && <BiasPanel report={result.bias_report} />}
              {activeTab === "drift" && <DriftPanel report={result.drift_report} />}
              {activeTab === "anomaly" && (
                <AnomalyPanel report={result.anomaly_report} />
              )}
              {activeTab === "mitigation" && result.recommended_fixes.length > 0 && (
                <MitigationPlanPanel result={result} />
              )}
              {activeTab === "visualization" &&
                result.optional.visualizations && (
                  <VisualizationPanel
                    charts={result.optional.visualizations.charts}
                    tables={result.optional.visualizations.tables}
                  />
                )}
            </div>

            {result.generated_code && (
              <div className="mt-6">
                <details className="group rounded-lg border border-zinc-200 dark:border-zinc-800">
                  <summary className="cursor-pointer px-4 py-3 text-sm font-medium text-zinc-700 hover:bg-zinc-50 dark:text-zinc-300 dark:hover:bg-zinc-900">
                    View Generated Preprocessing Code
                  </summary>
                  <pre className="overflow-x-auto border-t border-zinc-200 bg-zinc-900 p-4 text-xs text-green-400 dark:border-zinc-800">
                    <code>{result.generated_code}</code>
                  </pre>
                </details>
              </div>
            )}

            {result.optional.audit_report && (
              <div className="mt-6">
                <details className="group rounded-lg border border-zinc-200 dark:border-zinc-800">
                  <summary className="cursor-pointer px-4 py-3 text-sm font-medium text-zinc-700 hover:bg-zinc-50 dark:text-zinc-300 dark:hover:bg-zinc-900">
                    View Full Audit Report
                  </summary>
                  <div className="border-t border-zinc-200 p-4 dark:border-zinc-800">
                    <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                      {result.optional.audit_report.title}
                    </h3>
                    <p className="mt-1 text-xs text-zinc-500">
                      Generated: {result.optional.audit_report.generated_at}
                    </p>
                    <div className="mt-4 space-y-4">
                      {result.optional.audit_report.sections.map(
                        (section, i) => (
                          <div key={i}>
                            <div className="flex items-center gap-2">
                              <h4 className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                                {section.heading}
                              </h4>
                              <StatusBadge status={section.status} />
                            </div>
                            <ul className="mt-2 space-y-1">
                              {section.findings.map((finding, j) => (
                                <li
                                  key={j}
                                  className="text-sm text-zinc-600 dark:text-zinc-400"
                                >
                                  - {finding}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )
                      )}
                    </div>
                    <div className="mt-4 rounded bg-zinc-50 p-3 dark:bg-zinc-800">
                      <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                        Overall Verdict:{" "}
                      </span>
                      <span
                        className={
                          result.optional.audit_report.overall_verdict.startsWith("PASS")
                            ? "text-green-600"
                            : result.optional.audit_report.overall_verdict.startsWith("FAIL")
                              ? "text-red-600"
                              : "text-yellow-600"
                        }
                      >
                        {result.optional.audit_report.overall_verdict}
                      </span>
                    </div>
                  </div>
                </details>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function QuickActionButton({
  label,
  onClick,
  disabled,
  primary,
}: {
  label: string;
  onClick: () => void;
  disabled: boolean;
  primary?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
        primary
          ? "bg-blue-600 text-white hover:bg-blue-700 disabled:bg-blue-400"
          : "border border-zinc-300 text-zinc-700 hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-600 dark:text-zinc-300 dark:hover:bg-zinc-800"
      }`}
    >
      {label}
    </button>
  );
}

function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, string> = {
    pass: "bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400",
    warn: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-400",
    fail: "bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400",
  };

  return (
    <span
      className={`rounded px-2 py-0.5 text-xs font-medium ${
        colors[status] ?? "bg-zinc-100 text-zinc-700"
      }`}
    >
      {status.toUpperCase()}
    </span>
  );
}

function MitigationPlanPanel({ result }: { result: AnalysisResult }) {
  const plan = {
    issues: (result.bias_report?.problematic_slices.length ?? 0) > 0 || (result.drift_report?.root_cause_features.length ?? 0) > 0 || (result.anomaly_report?.outliers.length ?? 0) > 0
      ? [
          ...(result.bias_report?.problematic_slices.length ?? 0 > 0 ? [{ issue_type: "bias" as const, description: `Bias in ${result.bias_report?.problematic_slices.length} slice(s)`, severity: "high" as const, recommended_actions: ["Review biased slices", "Apply reweighing"], priority: 1 }] : []),
          ...(result.drift_report?.root_cause_features.length ?? 0 > 0 ? [{ issue_type: "drift" as const, description: `Drift in ${result.drift_report?.root_cause_features.length} feature(s)`, severity: (result.drift_report?.root_cause_features.length ?? 0) > 3 ? "high" as const : "medium" as const, recommended_actions: ["Retrain on recent data", "Monitor drift"], priority: 2 }] : []),
          ...(result.anomaly_report?.outliers.length ?? 0 > 0 ? [{ issue_type: "anomaly" as const, description: `${result.anomaly_report?.outliers.length} outlier(s)`, severity: (result.anomaly_report?.outliers.length ?? 0) > 5 ? "high" as const : "medium" as const, recommended_actions: ["Review outliers", "Apply clipping"], priority: 3 }] : []),
        ]
      : [],
    generated_code: result.generated_code,
    sql_patches: result.optional.sql_patches,
    pipeline_updates: result.optional.pipeline_updates,
    summary: "Mitigation plan generated based on analysis results.",
  };

  return <MitigationPanel plan={plan} />;
}
