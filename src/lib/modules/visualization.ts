import {
  VisualizationData,
  ChartData,
  TableData,
  BiasReport,
  DriftReport,
  AnomalyReport,
} from "../types";

export class VisualizationModule {
  generateVisualizations(
    biasReport: BiasReport | null,
    driftReport: DriftReport | null,
    anomalyReport: AnomalyReport | null
  ): VisualizationData {
    const charts: ChartData[] = [];
    const tables: TableData[] = [];

    if (biasReport) {
      charts.push(this.buildBiasBarChart(biasReport));
      tables.push(this.buildSliceComparisonTable(biasReport));
    }

    if (driftReport) {
      charts.push(this.buildDriftBarChart(driftReport));
    }

    if (anomalyReport) {
      charts.push(this.buildAnomalyChart(anomalyReport));
    }

    return { charts, tables };
  }

  private buildBiasBarChart(report: BiasReport): ChartData {
    return {
      type: "bar",
      title: "Slice Comparison: Metric Values vs Baseline",
      labels: report.slices.map((s) => s.slice_name),
      datasets: [
        {
          label: "Metric Value",
          data: report.slices.map((s) => s.value),
          color: "#3b82f6",
        },
        {
          label: "Baseline",
          data: report.slices.map((s) => s.baseline_value),
          color: "#9ca3af",
        },
      ],
    };
  }

  private buildDriftBarChart(report: DriftReport): ChartData {
    const allDrift = [...report.prediction_drift, ...report.feature_drift];
    return {
      type: "bar",
      title: "Feature Drift Scores (PSI)",
      labels: allDrift.map((d) => d.feature_name),
      datasets: [
        {
          label: "Drift Score",
          data: allDrift.map((d) => d.drift_score),
          color: "#ef4444",
        },
      ],
    };
  }

  private buildAnomalyChart(report: AnomalyReport): ChartData {
    return {
      type: "line",
      title: "Anomaly Z-Scores",
      labels: report.outliers.map((o) => o.feature),
      datasets: [
        {
          label: "Z-Score",
          data: report.outliers.map((o) => o.z_score),
          color: "#f59e0b",
        },
      ],
    };
  }

  private buildSliceComparisonTable(report: BiasReport): TableData {
    return {
      title: "Slice Comparison Details",
      headers: ["Slice", "Metric", "Value", "Baseline", "Difference", "Flagged"],
      rows: report.slices.map((s) => [
        s.slice_name,
        s.metric_name,
        s.value.toFixed(4),
        s.baseline_value.toFixed(4),
        s.difference.toFixed(4),
        s.flagged ? "Yes" : "No",
      ]),
    };
  }
}
