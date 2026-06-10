import { Card } from "../shared/Card";
import { Badge } from "../shared/Badge";
import { AnomalyReport } from "@/lib/types";

interface AnomalyPanelProps {
  report: AnomalyReport | null;
}

export function AnomalyPanel({ report }: AnomalyPanelProps) {
  if (!report) return null;

  return (
    <Card title="Anomaly Detection" status={report.overall_status}>
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <span className="text-sm text-zinc-500">Status:</span>
          <Badge variant={report.overall_status}>
            {report.overall_status.toUpperCase()}
          </Badge>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-sm text-zinc-500">Instability Score:</span>
          <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
            {report.instability_score.toFixed(4)}
          </span>
        </div>

        <p className="text-sm text-zinc-600 dark:text-zinc-300">{report.summary}</p>

        {report.outliers.length > 0 && (
          <div>
            <h4 className="mb-2 text-sm font-medium text-amber-600 dark:text-amber-400">
              Outliers ({report.outliers.length})
            </h4>
            <div className="space-y-2">
              {report.outliers.slice(0, 10).map((outlier) => (
                <div
                  key={outlier.id ?? outlier.feature}
                  className="rounded bg-amber-50 p-2 text-sm dark:bg-amber-900/20"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-amber-800 dark:text-amber-300">
                      {outlier.feature}
                    </span>
                    <Badge variant="warn">z={outlier.z_score.toFixed(2)}</Badge>
                  </div>
                  <p className="mt-1 text-xs text-amber-700 dark:text-amber-400">
                    {outlier.description}
                  </p>
                </div>
              ))}
              {report.outliers.length > 10 && (
                <p className="text-xs text-zinc-500">
                  +{report.outliers.length - 10} more outliers
                </p>
              )}
            </div>
          </div>
        )}

        {report.spikes.length > 0 && (
          <div>
            <h4 className="mb-2 text-sm font-medium text-red-600 dark:text-red-400">
              Spikes Detected ({report.spikes.length})
            </h4>
            <div className="space-y-2">
              {report.spikes.map((spike, i) => (
                <div
                  key={i}
                  className="rounded bg-red-50 p-2 text-sm dark:bg-red-900/20"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-red-800 dark:text-red-300">
                      {spike.metric}
                    </span>
                    <Badge variant="fail">{spike.severity}</Badge>
                  </div>
                  <p className="mt-1 text-xs text-red-700 dark:text-red-400">
                    Value: {spike.value.toFixed(2)} at {spike.timestamp}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}
