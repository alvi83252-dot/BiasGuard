import { Card } from "../shared/Card";
import { Badge } from "../shared/Badge";
import { DriftReport } from "@/lib/types";

interface DriftPanelProps {
  report: DriftReport | null;
}

export function DriftPanel({ report }: DriftPanelProps) {
  if (!report) return null;

  const allDrift = [...report.prediction_drift, ...report.feature_drift];

  return (
    <Card title="Drift Detection" status={report.overall_status}>
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <span className="text-sm text-zinc-500">Status:</span>
          <Badge variant={report.overall_status}>
            {report.overall_status.toUpperCase()}
          </Badge>
        </div>

        <p className="text-sm text-zinc-600 dark:text-zinc-300">{report.summary}</p>

        {report.data_quality_issues.length > 0 && (
          <div>
            <h4 className="mb-2 text-sm font-medium text-orange-600 dark:text-orange-400">
              Data Quality Issues
            </h4>
            <div className="space-y-2">
              {report.data_quality_issues.map((issue, i) => (
                <div
                  key={i}
                  className="rounded bg-orange-50 p-2 text-sm dark:bg-orange-900/20"
                >
                  <div className="flex items-center gap-2">
                    <Badge variant={issue.severity === "high" ? "fail" : "warn"}>
                      {issue.severity}
                    </Badge>
                    <span className="text-orange-700 dark:text-orange-400">
                      {issue.issue}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-orange-600 dark:text-orange-500">
                    {issue.details}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {allDrift.length > 0 && (
          <div>
            <h4 className="mb-2 text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Drift Metrics
            </h4>
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="border-b border-zinc-200 dark:border-zinc-700">
                    <th className="px-2 py-1 text-left text-zinc-500">Feature</th>
                    <th className="px-2 py-1 text-left text-zinc-500">Score</th>
                    <th className="px-2 py-1 text-left text-zinc-500">Threshold</th>
                    <th className="px-2 py-1 text-left text-zinc-500">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {allDrift.map((metric) => (
                    <tr
                      key={metric.feature_name}
                      className="border-b border-zinc-100 dark:border-zinc-800"
                    >
                      <td className="px-2 py-1 text-zinc-900 dark:text-zinc-100">
                        {metric.feature_name}
                      </td>
                      <td className="px-2 py-1 text-zinc-600 dark:text-zinc-400">
                        {metric.drift_score.toFixed(4)}
                      </td>
                      <td className="px-2 py-1 text-zinc-600 dark:text-zinc-400">
                        {metric.threshold}
                      </td>
                      <td className="px-2 py-1">
                        <Badge variant={metric.drifted ? "fail" : "pass"}>
                          {metric.drifted ? "Drifted" : "Stable"}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {report.root_cause_features.length > 0 && (
          <div>
            <h4 className="mb-2 text-sm font-medium text-red-600 dark:text-red-400">
              Root Cause Features
            </h4>
            <div className="flex flex-wrap gap-2">
              {report.root_cause_features.map((feature) => (
                <Badge key={feature} variant="fail">
                  {feature}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}
