import { ArizeMCPClient } from "../arize-mcp/client";
import { AnomalyReport, Outlier, Spike } from "../types";
import { ArizeAnomalyResponse } from "../arize-mcp/types";

export class AnomalyDetector {
  private client: ArizeMCPClient;

  constructor(client: ArizeMCPClient) {
    this.client = client;
  }

  async detect(
    modelId: string,
    startTime?: string,
    endTime?: string,
    sensitivity?: number
  ): Promise<AnomalyReport> {
    const response = await this.client.queryAnomalies({
      model_id: modelId,
      start_time: startTime,
      end_time: endTime,
      sensitivity: sensitivity ?? 3,
    });

    return this.transformResponse(response);
  }

  private transformResponse(response: ArizeAnomalyResponse): AnomalyReport {
    const outliers: Outlier[] = response.anomalies.map((a) => ({
      id: a.id,
      feature: a.feature,
      value: a.value,
      z_score: a.z_score,
      description: `Outlier in "${a.feature}": value ${a.value.toFixed(4)} (z-score: ${a.z_score.toFixed(2)})`,
    }));

    const spikes: Spike[] = response.anomalies
      .filter((a) => Math.abs(a.z_score) > 4)
      .map((a) => ({
        timestamp: a.timestamp,
        metric: a.feature,
        value: a.value,
        expected_range: [0, 0] as [number, number],
        severity: Math.abs(a.z_score) > 6 ? "high" : "medium",
      }));

    const flaggedCount = outliers.length;
    const overallStatus =
      flaggedCount === 0
        ? "pass"
        : flaggedCount <= 3
          ? "warn"
          : "fail";

    return {
      overall_status: overallStatus,
      outliers,
      spikes,
      instability_score: response.instability_score,
      summary: response.summary,
    };
  }
}
