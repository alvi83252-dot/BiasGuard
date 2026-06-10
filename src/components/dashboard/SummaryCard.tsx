import { Card } from "../shared/Card";
import { Badge } from "../shared/Badge";
import { AnalysisResult } from "@/lib/types";

interface SummaryCardProps {
  result: AnalysisResult;
}

export function SummaryCard({ result }: SummaryCardProps) {
  const issueCount = result.issues_detected.length;
  const hasFailures =
    result.bias_report?.overall_status === "fail" ||
    result.drift_report?.overall_status === "fail" ||
    result.anomaly_report?.overall_status === "fail";

  return (
    <Card title="Analysis Summary" status={hasFailures ? "fail" : issueCount > 0 ? "warn" : "pass"}>
      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <Badge variant={hasFailures ? "fail" : issueCount > 0 ? "warn" : "pass"}>
            {hasFailures ? "Issues Found" : issueCount > 0 ? "Warnings" : "Healthy"}
          </Badge>
          <span className="text-sm text-zinc-500">
            {issueCount} issue{issueCount !== 1 ? "s" : ""} detected
          </span>
        </div>

        <p className="text-sm whitespace-pre-line text-zinc-600 dark:text-zinc-300">
          {result.summary}
        </p>

        {result.issues_detected.length > 0 && (
          <div>
            <h4 className="mb-2 text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Issues Detected
            </h4>
            <ul className="space-y-1">
              {result.issues_detected.map((issue, i) => (
                <li
                  key={i}
                  className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
                  {issue}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          {result.bias_report && (
            <Badge variant={result.bias_report.overall_status === "fail" ? "fail" : result.bias_report.overall_status === "warn" ? "warn" : "pass"}>
              Bias: {result.bias_report.overall_status.toUpperCase()}
            </Badge>
          )}
          {result.drift_report && (
            <Badge variant={result.drift_report.overall_status === "fail" ? "fail" : result.drift_report.overall_status === "warn" ? "warn" : "pass"}>
              Drift: {result.drift_report.overall_status.toUpperCase()}
            </Badge>
          )}
          {result.anomaly_report && (
            <Badge variant={result.anomaly_report.overall_status === "fail" ? "fail" : result.anomaly_report.overall_status === "warn" ? "warn" : "pass"}>
              Anomalies: {result.anomaly_report.overall_status.toUpperCase()}
            </Badge>
          )}
        </div>

        {result.recommended_fixes.length > 0 && (
          <div>
            <h4 className="mb-2 text-sm font-medium text-blue-600 dark:text-blue-400">
              Recommended Fixes
            </h4>
            <ul className="space-y-1">
              {result.recommended_fixes.map((fix, i) => (
                <li
                  key={i}
                  className="text-sm text-zinc-600 dark:text-zinc-400"
                >
                  {fix}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </Card>
  );
}
