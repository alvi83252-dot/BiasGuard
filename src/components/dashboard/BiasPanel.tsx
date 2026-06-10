import { Card } from "../shared/Card";
import { Badge } from "../shared/Badge";
import { BiasReport } from "@/lib/types";

interface BiasPanelProps {
  report: BiasReport | null;
}

export function BiasPanel({ report }: BiasPanelProps) {
  if (!report) return null;

  return (
    <Card title="Bias & Fairness Analysis" status={report.overall_status}>
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <span className="text-sm text-zinc-500">Status:</span>
          <Badge variant={report.overall_status}>
            {report.overall_status.toUpperCase()}
          </Badge>
        </div>

        <p className="text-sm text-zinc-600 dark:text-zinc-300">{report.summary}</p>

        {report.metrics.disparate_impact !== undefined && (
          <div>
            <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Disparate Impact:
            </span>
            <span className="ml-2 text-sm text-zinc-600 dark:text-zinc-400">
              {report.metrics.disparate_impact.toFixed(3)}
              {report.metrics.disparate_impact < 0.8 || report.metrics.disparate_impact > 1.25
                ? " (Flagged)"
                : " (OK)"}
            </span>
          </div>
        )}

        {report.problematic_slices.length > 0 && (
          <div>
            <h4 className="mb-2 text-sm font-medium text-red-600 dark:text-red-400">
              Problematic Slices ({report.problematic_slices.length})
            </h4>
            <ul className="space-y-1">
              {report.problematic_slices.map((slice) => (
                <li
                  key={slice}
                  className="rounded bg-red-50 px-2 py-1 text-sm text-red-700 dark:bg-red-900/20 dark:text-red-400"
                >
                  {slice}
                </li>
              ))}
            </ul>
          </div>
        )}

        {report.root_causes.length > 0 && (
          <div>
            <h4 className="mb-2 text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Root Causes
            </h4>
            <ul className="space-y-1">
              {report.root_causes.map((cause, i) => (
                <li
                  key={i}
                  className="rounded bg-zinc-50 px-2 py-1 text-sm text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400"
                >
                  {cause}
                </li>
              ))}
            </ul>
          </div>
        )}

        {report.slices.length > 0 && (
          <div>
            <h4 className="mb-2 text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Slice Details
            </h4>
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="border-b border-zinc-200 dark:border-zinc-700">
                    <th className="px-2 py-1 text-left text-zinc-500">Slice</th>
                    <th className="px-2 py-1 text-left text-zinc-500">Value</th>
                    <th className="px-2 py-1 text-left text-zinc-500">Baseline</th>
                    <th className="px-2 py-1 text-left text-zinc-500">Diff</th>
                    <th className="px-2 py-1 text-left text-zinc-500">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {report.slices.map((slice) => (
                    <tr
                      key={slice.slice_name}
                      className="border-b border-zinc-100 dark:border-zinc-800"
                    >
                      <td className="px-2 py-1 text-zinc-900 dark:text-zinc-100">
                        {slice.slice_name}
                      </td>
                      <td className="px-2 py-1 text-zinc-600 dark:text-zinc-400">
                        {slice.value.toFixed(3)}
                      </td>
                      <td className="px-2 py-1 text-zinc-600 dark:text-zinc-400">
                        {slice.baseline_value.toFixed(3)}
                      </td>
                      <td className="px-2 py-1 text-zinc-600 dark:text-zinc-400">
                        {slice.difference.toFixed(3)}
                      </td>
                      <td className="px-2 py-1">
                        <Badge variant={slice.flagged ? "fail" : "pass"}>
                          {slice.flagged ? "Flagged" : "OK"}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}
