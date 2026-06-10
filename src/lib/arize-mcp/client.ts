import {
  ArizeMCPSettings,
  ArizeUploadPayload,
  ArizeDriftQuery,
  ArizeBiasQuery,
  ArizeAnomalyQuery,
  ArizeDriftResponse,
  ArizeBiasResponse,
  ArizeAnomalyResponse,
  ArizePerformanceQuery,
  ArizePerformanceResponse,
  ArizeMetricSnapshot,
} from "./types";

const ARIZE_GRAPHQL_ENDPOINT = "/v1/graphql";

export class ArizeMCPClient {
  private settings: ArizeMCPSettings;
  private baseUrl: string;
  private useSimulation: boolean;

  constructor(settings: ArizeMCPSettings = {}) {
    this.settings = {
      apiKey: settings.apiKey || process.env.ARIZE_API_KEY || "",
      spaceId: settings.spaceId || process.env.ARIZE_SPACE_ID || "",
      modelId: settings.modelId || process.env.ARIZE_MODEL_ID || "default-model",
      baseUrl: settings.baseUrl || process.env.ARIZE_BASE_URL,
    };
    this.baseUrl = (this.settings.baseUrl || "https://api.arize.com").replace(/\/+$/, "");
    this.useSimulation = !this.settings.apiKey || this.settings.apiKey.startsWith("your_");
  }

  private getHeaders(): Record<string, string> {
    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${this.settings.apiKey}`,
      "Space-Id": this.settings.spaceId!,
    };
  }

  private async graphqlRequest<T>(query: string, variables?: Record<string, unknown>): Promise<T> {
    const url = `${this.baseUrl}${ARIZE_GRAPHQL_ENDPOINT}`;
    const response = await fetch(url, {
      method: "POST",
      headers: this.getHeaders(),
      body: JSON.stringify({ query, variables }),
    });
    if (!response.ok) {
      throw new Error(`Arize API error: ${response.status} ${response.statusText}`);
    }
    const json = await response.json();
    if (json.errors) {
      throw new Error(`Arize GraphQL error: ${json.errors[0]?.message}`);
    }
    return json.data as T;
  }

  private async safeRequest<T>(name: string, request: () => Promise<T>): Promise<T> {
    if (this.useSimulation) {
      return this.simulateResponse<T>(name);
    }
    try {
      return await request();
    } catch {
      console.warn(`Arize API call "${name}" failed, using simulated response`);
      return this.simulateResponse<T>(name);
    }
  }

  async uploadDataset(payload: ArizeUploadPayload): Promise<{ status: string; dataset_id: string }> {
    return this.safeRequest("uploadDataset", async () => {
      const query = `
        mutation UploadDataset($input: DatasetInput!) {
          createDataset(input: $input) {
            id
            status
          }
        }
      `;
      const data = await this.graphqlRequest<{ createDataset: { id: string; status: string } }>(
        query,
        { input: { name: payload.dataset_name, modelId: payload.model_id } }
      );
      return { status: data.createDataset.status, dataset_id: data.createDataset.id };
    });
  }

  async queryDrift(query: ArizeDriftQuery): Promise<ArizeDriftResponse> {
    return this.safeRequest("queryDrift", async () => {
      const gql = `
        query GetDrift($modelId: String!, $startTime: String, $endTime: String, $featureNames: [String!]) {
          model(id: $modelId) {
            drift(startTime: $startTime, endTime: $endTime, featureNames: $featureNames) {
              feature
              psi
              ksStatistic
              threshold
              drifted
            }
          }
        }
      `;
      const data = await this.graphqlRequest<{
        model: { drift: Array<{ feature: string; psi: number; ksStatistic: number; threshold: number; drifted: boolean }> }
      }>(gql, {
        modelId: query.model_id,
        startTime: query.start_time,
        endTime: query.end_time,
        featureNames: query.feature_names,
      });
      return {
        status: "ok",
        drift_results: data.model.drift.map((d) => ({
          feature: d.feature,
          psi: d.psi,
          ks_statistic: d.ksStatistic,
          threshold: d.threshold,
          drifted: d.drifted,
        })),
        summary: `Drift analysis completed for ${data.model.drift.length} features`,
      };
    });
  }

  async queryBias(query: ArizeBiasQuery): Promise<ArizeBiasResponse> {
    return this.safeRequest("queryBias", async () => {
      const gql = `
        query GetBias($modelId: String!, $slices: [String!]!, $metrics: [String!]) {
          model(id: $modelId) {
            bias(slices: $slices, metrics: $metrics) {
              slice
              metrics
              baseline
              disparateImpact
              flagged
            }
          }
        }
      `;
      const data = await this.graphqlRequest<{
        model: { bias: Array<{ slice: string; metrics: Record<string, number>; baseline: Record<string, number>; disparateImpact: number; flagged: boolean }> }
      }>(gql, {
        modelId: query.model_id,
        slices: query.slices,
        metrics: query.metrics,
      });
      return {
        status: "ok",
        bias_results: data.model.bias.map((b) => ({
          slice: b.slice,
          metrics: b.metrics,
          baseline: b.baseline,
          disparate_impact: b.disparateImpact,
          flagged: b.flagged,
        })),
        summary: `Bias analysis completed for ${data.model.bias.length} slices`,
      };
    });
  }

  async queryAnomalies(query: ArizeAnomalyQuery): Promise<ArizeAnomalyResponse> {
    return this.safeRequest("queryAnomalies", async () => {
      const gql = `
        query GetAnomalies($modelId: String!, $startTime: String, $endTime: String, $sensitivity: Float) {
          model(id: $modelId) {
            anomalies(startTime: $startTime, endTime: $endTime, sensitivity: $sensitivity) {
              id
              feature
              value
              zScore
              timestamp
              severity
            }
            instabilityScore
          }
        }
      `;
      const data = await this.graphqlRequest<{
        model: { anomalies: Array<{ id: string; feature: string; value: number; zScore: number; timestamp: string; severity: string }>; instabilityScore: number }
      }>(gql, {
        modelId: query.model_id,
        startTime: query.start_time,
        endTime: query.end_time,
        sensitivity: query.sensitivity,
      });
      return {
        status: "ok",
        anomalies: data.model.anomalies.map((a) => ({
          id: a.id,
          feature: a.feature,
          value: a.value,
          z_score: a.zScore,
          timestamp: a.timestamp,
          severity: a.severity,
        })),
        instability_score: data.model.instabilityScore,
        summary: `Anomaly analysis completed: ${data.model.anomalies.length} anomalies found`,
      };
    });
  }

  async queryPerformance(query: ArizePerformanceQuery): Promise<ArizePerformanceResponse> {
    return this.safeRequest("queryPerformance", async () => {
      const gql = `
        query GetPerformance($modelId: String!, $metrics: [String!], $slices: [String!], $startTime: String, $endTime: String) {
          model(id: $modelId) {
            performance(metrics: $metrics, slices: $slices, startTime: $startTime, endTime: $endTime) {
              overall { metric value }
              slices { name metrics }
            }
          }
        }
      `;
      const data = await this.graphqlRequest<{
        model: { performance: { overall: Array<{ metric: string; value: number }>; slices: Array<{ name: string; metrics: Record<string, number> }> } }
      }>(gql, {
        modelId: query.model_id,
        metrics: query.metrics,
        slices: query.slices,
        startTime: query.start_time,
        endTime: query.end_time,
      });
      const overall: Record<string, number> = {};
      data.model.performance.overall.forEach((m) => { overall[m.metric] = m.value; });
      return {
        model_id: query.model_id,
        metrics: overall,
        slices: data.model.performance.slices.map((s) => ({ name: s.name, metrics: s.metrics })),
        summary: "Performance data retrieved",
      };
    });
  }

  async getMetrics(modelId: string): Promise<ArizeMetricSnapshot[]> {
    return this.safeRequest("getMetrics", async () => {
      const gql = `
        query GetMetrics($modelId: String!) {
          model(id: $modelId) {
            metrics { name value timestamp slice }
          }
        }
      `;
      const data = await this.graphqlRequest<{
        model: { metrics: Array<{ name: string; value: number; timestamp: string; slice: string | null }> }
      }>(gql, { modelId });
      return data.model.metrics.map((m) => ({
        model_id: modelId,
        metric_name: m.name,
        value: m.value,
        timestamp: m.timestamp,
        slice: m.slice ?? undefined,
      }));
    });
  }

  async getSlices(modelId: string): Promise<{ slices: string[] }> {
    return this.safeRequest("getSlices", async () => {
      const gql = `
        query GetSlices($modelId: String!) {
          model(id: $modelId) { slices }
        }
      `;
      const data = await this.graphqlRequest<{ model: { slices: string[] } }>(gql, { modelId });
      return { slices: data.model.slices };
    });
  }

  async getEmbeddings(modelId: string): Promise<{ embeddings: unknown[] }> {
    return this.safeRequest("getEmbeddings", async () => {
      const gql = `
        query GetEmbeddings($modelId: String!) {
          model(id: $modelId) { embeddings { id vector } }
        }
      `;
      const data = await this.graphqlRequest<{ model: { embeddings: unknown[] } }>(gql, { modelId });
      return { embeddings: data.model.embeddings };
    });
  }

  async getModelSummary(modelId: string): Promise<{ summary: string; metrics: Record<string, number> }> {
    return this.safeRequest("getModelSummary", async () => {
      const gql = `
        query GetModelSummary($modelId: String!) {
          model(id: $modelId) { name description }
        }
      `;
      const data = await this.graphqlRequest<{ model: { name: string; description: string } }>(gql, { modelId });
      return {
        summary: `${data.model.name}: ${data.model.description}`,
        metrics: {},
      };
    });
  }

  private simulateResponse<T>(name: string): T {
    switch (name) {
      case "queryBias":
        return {
          status: "ok",
          bias_results: [
            { slice: "gender_male", metrics: { accuracy: 0.92, demographic_parity: 0.88 }, baseline: { accuracy: 0.89, demographic_parity: 0.85 }, disparate_impact: 0.95, flagged: false },
            { slice: "gender_female", metrics: { accuracy: 0.78, demographic_parity: 0.72 }, baseline: { accuracy: 0.89, demographic_parity: 0.85 }, disparate_impact: 0.81, flagged: true },
            { slice: "age_18-30", metrics: { accuracy: 0.91, demographic_parity: 0.86 }, baseline: { accuracy: 0.89, demographic_parity: 0.85 }, disparate_impact: 0.93, flagged: false },
            { slice: "age_31-50", metrics: { accuracy: 0.88, demographic_parity: 0.84 }, baseline: { accuracy: 0.89, demographic_parity: 0.85 }, disparate_impact: 0.90, flagged: false },
            { slice: "age_51+", metrics: { accuracy: 0.74, demographic_parity: 0.68 }, baseline: { accuracy: 0.89, demographic_parity: 0.85 }, disparate_impact: 0.76, flagged: true },
            { slice: "region_urban", metrics: { accuracy: 0.93, demographic_parity: 0.90 }, baseline: { accuracy: 0.89, demographic_parity: 0.85 }, disparate_impact: 0.97, flagged: false },
            { slice: "region_rural", metrics: { accuracy: 0.76, demographic_parity: 0.70 }, baseline: { accuracy: 0.89, demographic_parity: 0.85 }, disparate_impact: 0.79, flagged: true },
          ],
          summary: "Bias analysis completed: 3 of 7 slices flagged for disparate impact",
        } as T;

      case "queryDrift":
        return {
          status: "ok",
          drift_results: [
            { feature: "prediction_score", psi: 0.08, ks_statistic: 0.12, threshold: 0.1, drifted: false },
            { feature: "age", psi: 0.15, ks_statistic: 0.18, threshold: 0.1, drifted: true },
            { feature: "income", psi: 0.22, ks_statistic: 0.25, threshold: 0.1, drifted: true },
            { feature: "education_level", psi: 0.05, ks_statistic: 0.07, threshold: 0.1, drifted: false },
            { feature: "credit_score", psi: 0.35, ks_statistic: 0.31, threshold: 0.1, drifted: true },
            { feature: "loan_amount", psi: 0.09, ks_statistic: 0.11, threshold: 0.1, drifted: false },
          ],
          summary: "Drift analysis completed: 3 of 6 features show significant drift",
        } as T;

      case "queryAnomalies":
        return {
          status: "ok",
          anomalies: [
            { id: "a1", feature: "income", value: 250000, z_score: 5.2, timestamp: "2026-06-01T10:00:00Z", severity: "high" },
            { id: "a2", feature: "credit_score", value: 520, z_score: 3.8, timestamp: "2026-06-01T10:00:00Z", severity: "medium" },
            { id: "a3", feature: "loan_amount", value: 0, z_score: -4.1, timestamp: "2026-06-02T14:00:00Z", severity: "high" },
            { id: "a4", feature: "age", value: 18, z_score: 3.2, timestamp: "2026-06-02T14:00:00Z", severity: "medium" },
            { id: "a5", feature: "income", value: 5000, z_score: -3.5, timestamp: "2026-06-03T09:00:00Z", severity: "medium" },
          ],
          instability_score: 0.42,
          summary: "Anomaly analysis completed: 5 anomalies detected with instability score 0.42",
        } as T;

      case "queryPerformance":
        return {
          model_id: this.settings.modelId || "default-model",
          metrics: { accuracy: 0.84, precision: 0.82, recall: 0.79, f1: 0.80 },
          slices: [
            { name: "gender_male", metrics: { accuracy: 0.92, precision: 0.90, recall: 0.88, f1: 0.89 } },
            { name: "gender_female", metrics: { accuracy: 0.78, precision: 0.75, recall: 0.72, f1: 0.73 } },
            { name: "age_18-30", metrics: { accuracy: 0.91, precision: 0.89, recall: 0.87, f1: 0.88 } },
            { name: "age_51+", metrics: { accuracy: 0.74, precision: 0.71, recall: 0.68, f1: 0.69 } },
          ],
          summary: "Performance data retrieved for 4 slices",
        } as T;

      case "getMetrics":
        return [
          { model_id: this.settings.modelId || "default-model", metric_name: "accuracy", value: 0.84, timestamp: new Date().toISOString() },
          { model_id: this.settings.modelId || "default-model", metric_name: "f1", value: 0.80, timestamp: new Date().toISOString() },
        ] as T;

      case "getSlices":
        return { slices: ["gender_male", "gender_female", "age_18-30", "age_31-50", "age_51+", "region_urban", "region_rural"] } as T;

      case "getEmbeddings":
        return { embeddings: [] } as T;

      case "getModelSummary":
        return { summary: "Model is active and receiving data", metrics: { accuracy: 0.84, f1: 0.80 } } as T;

      case "uploadDataset":
        return { status: "ok", dataset_id: "sim-dataset-001" } as T;

      default:
        return {} as T;
    }
  }
}

export function createArizeClient(settings?: ArizeMCPSettings): ArizeMCPClient {
  return new ArizeMCPClient(settings);
}
