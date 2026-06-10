import { Card } from "../shared/Card";
import { ChartData, TableData } from "@/lib/types";

interface VisualizationPanelProps {
  charts: ChartData[];
  tables: TableData[];
}

export function VisualizationPanel({ charts, tables }: VisualizationPanelProps) {
  if (charts.length === 0 && tables.length === 0) return null;

  return (
    <Card title="Visualizations">
      <div className="space-y-6">
        {charts.map((chart, i) => (
          <div key={i}>
            <h4 className="mb-3 text-sm font-medium text-zinc-700 dark:text-zinc-300">
              {chart.title}
            </h4>
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="border-b border-zinc-200 dark:border-zinc-700">
                    <th className="px-3 py-2 text-left font-medium text-zinc-500">Label</th>
                    {chart.datasets.map((ds) => (
                      <th
                        key={ds.label}
                        className="px-3 py-2 text-left font-medium text-zinc-500"
                      >
                        {ds.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {chart.labels.map((label, j) => (
                    <tr
                      key={j}
                      className="border-b border-zinc-100 dark:border-zinc-800"
                    >
                      <td className="px-3 py-2 text-zinc-900 dark:text-zinc-100">
                        {label}
                      </td>
                      {chart.datasets.map((ds) => (
                        <td
                          key={ds.label}
                          className="px-3 py-2 text-zinc-600 dark:text-zinc-400"
                        >
                          {ds.data[j]?.toFixed(3)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}

        {tables.map((table, i) => (
          <div key={i}>
            <h4 className="mb-3 text-sm font-medium text-zinc-700 dark:text-zinc-300">
              {table.title}
            </h4>
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="border-b border-zinc-200 dark:border-zinc-700">
                    {table.headers.map((header) => (
                      <th
                        key={header}
                        className="px-3 py-2 text-left font-medium text-zinc-500"
                      >
                        {header}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {table.rows.map((row, j) => (
                    <tr
                      key={j}
                      className="border-b border-zinc-100 dark:border-zinc-800"
                    >
                      {row.map((cell, k) => (
                        <td
                          key={k}
                          className="px-3 py-2 text-zinc-600 dark:text-zinc-400"
                        >
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
