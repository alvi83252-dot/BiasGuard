import { MultiModelComparison } from "../types";

export class MultiModelComparisonModule {
  compare(models: ModelMetrics[]): MultiModelComparison {
    const modelNames = models.map((m) => m.name);
    const metrics: Record<string, Record<string, number>> = {};

    for (const model of models) {
      metrics[model.name] = {};
      for (const [key, val] of Object.entries(model.metrics)) {
        metrics[model.name][key] = val;
      }
    }

    const fairnessRanking = MultiModelComparisonModule.rankByFairness(models);
    const stabilityRanking = MultiModelComparisonModule.rankByStability(models);
    const recommendation = fairnessRanking[0] === stabilityRanking[0]
      ? `Model "${fairnessRanking[0]}" is recommended - best in both fairness and stability.`
      : `Model "${fairnessRanking[0]}" is fairest, but "${stabilityRanking[0]}" is most stable. Consider tradeoffs.`;

    return {
      models: modelNames,
      metrics,
      fairness_ranking: fairnessRanking,
      stability_ranking: stabilityRanking,
      recommendation,
    };
  }

  private static rankByFairness(models: ModelMetrics[]): string[] {
    return [...models]
      .sort((a, b) => {
        const aFairness = a.metrics["disparate_impact"] ?? a.metrics["demographic_parity"] ?? 0;
        const bFairness = b.metrics["disparate_impact"] ?? b.metrics["demographic_parity"] ?? 0;
        return Math.abs(bFairness - 1) - Math.abs(aFairness - 1);
      })
      .map((m) => m.name);
  }

  private static rankByStability(models: ModelMetrics[]): string[] {
    return [...models]
      .sort((a, b) => {
        const aDrift = a.drift_score ?? a.metrics["instability_score"] ?? 0;
        const bDrift = b.drift_score ?? b.metrics["instability_score"] ?? 0;
        return aDrift - bDrift;
      })
      .map((m) => m.name);
  }
}

export interface ModelMetrics {
  name: string;
  metrics: Record<string, number>;
  slices?: Record<string, Record<string, number>>;
  drift_score?: number;
}
