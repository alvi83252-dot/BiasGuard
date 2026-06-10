import { ArizeMCPClient } from "../arize-mcp/client";
import { BiasReport, SliceComparison } from "../types";
import { ArizeBiasResponse } from "../arize-mcp/types";

export class BiasAnalyzer {
  private client: ArizeMCPClient;

  constructor(client: ArizeMCPClient) {
    this.client = client;
  }

  async analyze(
    modelId: string,
    slices: string[],
    metrics?: string[]
  ): Promise<BiasReport> {
    const response = await this.client.queryBias({
      model_id: modelId,
      slices,
      metrics,
    });

    return this.transformResponse(response);
  }

  private transformResponse(response: ArizeBiasResponse): BiasReport {
    const sliceComparisons: SliceComparison[] = response.bias_results.map(
      (r) => {
        const metricName = Object.keys(r.metrics)[0] || "unknown";
        const value = r.metrics[metricName] ?? 0;
        const baselineValue = r.baseline[metricName] ?? 0;
        return {
          slice_name: r.slice,
          metric_name: metricName,
          value,
          baseline_value: baselineValue,
          difference: value - baselineValue,
          flagged: r.flagged,
        };
      }
    );

    const problematicSlices = sliceComparisons
      .filter((s) => s.flagged)
      .map((s) => s.slice_name);

    const flaggedMetrics = sliceComparisons.filter((s) => s.flagged);
    const overallStatus = this.determineOverallStatus(flaggedMetrics.length, sliceComparisons.length);

    return {
      overall_status: overallStatus,
      metrics: this.extractMetrics(response),
      slices: sliceComparisons,
      problematic_slices: problematicSlices,
      root_causes: this.analyzeRootCauses(sliceComparisons),
      summary: response.summary,
    };
  }

  private determineOverallStatus(
    flaggedCount: number,
    totalCount: number
  ): "pass" | "warn" | "fail" {
    if (flaggedCount === 0) return "pass";
    const ratio = flaggedCount / totalCount;
    if (ratio < 0.2) return "warn";
    return "fail";
  }

  private extractMetrics(
    response: ArizeBiasResponse
  ): BiasReport["metrics"] {
    const metrics: BiasReport["metrics"] = {};
    for (const result of response.bias_results) {
      if (result.disparate_impact !== undefined) {
        metrics.disparate_impact = result.disparate_impact;
      }
      for (const [key, val] of Object.entries(result.metrics)) {
        if (!metrics[key as keyof typeof metrics]) {
          (metrics as Record<string, number>)[key] = val;
        }
      }
    }
    return metrics;
  }

  private analyzeRootCauses(slices: SliceComparison[]): string[] {
    const causes: string[] = [];
    const flagged = slices.filter((s) => s.flagged);

    for (const slice of flagged) {
      if (slice.metric_name.includes("demographic") || slice.metric_name.includes("parity")) {
        causes.push(
          `Disparity detected in "${slice.slice_name}": ${slice.metric_name} differs by ${Math.abs(slice.difference).toFixed(3)}`
        );
      }
      if (slice.metric_name.includes("opportunity")) {
        causes.push(
          `Unequal opportunity in "${slice.slice_name}": ${slice.metric_name} = ${slice.value.toFixed(3)} vs baseline ${slice.baseline_value.toFixed(3)}`
        );
      }
    }

    if (causes.length === 0 && flagged.length > 0) {
      causes.push(`Bias detected in ${flagged.length} slice(s), review flagged segments`);
    }

    return causes;
  }
}
