import { Card } from "../shared/Card";
import { Badge } from "../shared/Badge";
import { MitigationPlan } from "@/lib/types";

interface MitigationPanelProps {
  plan: MitigationPlan | null;
}

const severityOrder: Record<string, number> = {
  high: 0,
  medium: 1,
  low: 2,
};

export function MitigationPanel({ plan }: MitigationPanelProps) {
  if (!plan || plan.issues.length === 0) return null;

  const sortedIssues = [...plan.issues].sort(
    (a, b) => (severityOrder[a.severity] ?? 99) - (severityOrder[b.severity] ?? 99)
  );

  return (
    <Card title="Mitigation Plan" status={
      plan.issues.some((i) => i.severity === "high") ? "fail" :
      plan.issues.some((i) => i.severity === "medium") ? "warn" :
      "pass"
    }>
      <div className="space-y-4">
        <p className="text-sm whitespace-pre-line text-zinc-600 dark:text-zinc-300">
          {plan.summary}
        </p>

        <div className="space-y-3">
          {sortedIssues.map((issue, i) => (
            <div
              key={i}
              className="rounded-lg border border-zinc-200 p-3 dark:border-zinc-700"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Badge
                    variant={
                      issue.severity === "high"
                        ? "fail"
                        : issue.severity === "medium"
                          ? "warn"
                          : "pass"
                    }
                  >
                    {issue.severity}
                  </Badge>
                  <span className="text-xs font-medium uppercase tracking-wider text-zinc-500">
                    {issue.issue_type}
                  </span>
                </div>
                <span className="text-xs text-zinc-400">
                  Priority: {issue.priority}
                </span>
              </div>
              <p className="mt-2 text-sm text-zinc-800 dark:text-zinc-200">
                {issue.description}
              </p>
              <ul className="mt-2 space-y-1">
                {issue.recommended_actions.map((action, j) => (
                  <li
                    key={j}
                    className="flex items-start gap-2 text-sm text-zinc-600 dark:text-zinc-400"
                  >
                    <span className="mt-0.5 text-blue-500">&bull;</span>
                    {action}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {plan.generated_code && (
          <div>
            <h4 className="mb-2 text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Generated Preprocessing Code
            </h4>
            <pre className="overflow-x-auto rounded bg-zinc-900 p-4 text-xs text-green-400">
              <code>{plan.generated_code}</code>
            </pre>
          </div>
        )}

        {plan.sql_patches && (
          <div>
            <h4 className="mb-2 text-sm font-medium text-zinc-700 dark:text-zinc-300">
              SQL Patches
            </h4>
            <pre className="overflow-x-auto rounded bg-zinc-900 p-4 text-xs text-blue-400">
              <code>{plan.sql_patches}</code>
            </pre>
          </div>
        )}

        {plan.pipeline_updates && (
          <div>
            <h4 className="mb-2 text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Pipeline Configuration Updates
            </h4>
            <pre className="overflow-x-auto rounded bg-zinc-900 p-4 text-xs text-yellow-400">
              <code>{plan.pipeline_updates}</code>
            </pre>
          </div>
        )}
      </div>
    </Card>
  );
}
