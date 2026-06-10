import { ArizeMCPClient } from "../arize-mcp/client";
import { DriftReport, DriftMetric, DataQualityIssue } from "../types";
import { ArizeDriftResponse } from "../arize-mcp/types";

export class DriftDetector {
  private client: ArizeMCPClient;

  constructor(client: ArizeMCPClient) {
    this.client = client;
  }

  async detect(
    modelId: string,
    featureNames?: string[],
    startTime?: string,
    endTime?: string
  ): Promise<DriftReport> {
    const response = await this.client.queryDrift({
      model_id: modelId,
      start_time: startTime,
      end_time: endTime,
      feature_names: featureNames,
    });

    return this.transformResponse(response);
  }

  private transformResponse(response: ArizeDriftResponse): DriftReport {
    const driftMetrics: DriftMetric[] = response.drift_results.map((d) => ({
      feature_name: d.feature,
      drift_score: d.psi ?? d.ks_statistic ?? 0,
      threshold: d.threshold,
      drifted: d.drifted,
      distribution_change: d.drifted
        ? `${d.feature} distribution shifted (PSI: ${(d.psi ?? 0).toFixed(4)})`
        : undefined,
    }));

    const driftedFeatures = driftMetrics.filter((d) => d.drifted);
    const dataQualityIssues = this.inferDataQualityIssues(driftMetrics);

    const overallStatus =
      driftedFeatures.length === 0
        ? "pass"
        : driftedFeatures.length <= 2
          ? "warn"
          : "fail";

    return {
      overall_status: overallStatus,
      prediction_drift: driftMetrics.filter((d) =>
        d.feature_name.toLowerCase().includes("prediction") ||
        d.feature_name.toLowerCase().includes("score")
      ),
      feature_drift: driftMetrics.filter(
        (d) =>
          !d.feature_name.toLowerCase().includes("prediction") &&
          !d.feature_name.toLowerCase().includes("score")
      ),
      data_quality_issues: dataQualityIssues,
      root_cause_features: driftedFeatures.map((d) => d.feature_name),
      summary: response.summary,
    };
  }

  private inferDataQualityIssues(
    metrics: DriftMetric[]
  ): DataQualityIssue[] {
    const issues: DataQualityIssue[] = [];
    const highDrift = metrics.filter((m) => m.drift_score > m.threshold * 2);

    for (const metric of highDrift) {
      issues.push({
        issue: `Significant distribution shift in "${metric.feature_name}"`,
        severity: metric.drift_score > metric.threshold * 3 ? "high" : "medium",
        details: `PSI/KS score ${metric.drift_score.toFixed(4)} exceeds threshold ${metric.threshold}`,
      });
    }

    return issues;
  }
}
