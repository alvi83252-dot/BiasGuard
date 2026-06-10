export interface ArizeMCPSettings {
  apiKey?: string;
  spaceId?: string;
  modelId?: string;
  baseUrl?: string;
}

export interface ArizeUploadPayload {
  model_id: string;
  dataset_name: string;
  predictions: Record<string, unknown>[];
  ground_truth?: Record<string, unknown>[];
  features?: string[];
  timestamp_column?: string;
  prediction_column?: string;
  actual_column?: string;
}

export interface ArizeDriftQuery {
  model_id: string;
  start_time?: string;
  end_time?: string;
  feature_names?: string[];
}

export interface ArizeBiasQuery {
  model_id: string;
  slices: string[];
  metrics?: string[];
}

export interface ArizeAnomalyQuery {
  model_id: string;
  start_time?: string;
  end_time?: string;
  sensitivity?: number;
}

export interface ArizeMetricSnapshot {
  model_id: string;
  metric_name: string;
  value: number;
  timestamp: string;
  slice?: string;
}

export interface ArizeDriftResponse {
  status: string;
  drift_results: Array<{
    feature: string;
    psi: number;
    ks_statistic?: number;
    threshold: number;
    drifted: boolean;
  }>;
  summary: string;
}

export interface ArizeBiasResponse {
  status: string;
  bias_results: Array<{
    slice: string;
    metrics: Record<string, number>;
    baseline: Record<string, number>;
    disparate_impact?: number;
    flagged: boolean;
  }>;
  summary: string;
}

export interface ArizeAnomalyResponse {
  status: string;
  anomalies: Array<{
    id: string;
    feature: string;
    value: number;
    z_score: number;
    timestamp: string;
    severity: string;
  }>;
  instability_score: number;
  summary: string;
}

export interface ArizePerformanceQuery {
  model_id: string;
  metrics?: string[];
  slices?: string[];
  start_time?: string;
  end_time?: string;
}

export interface ArizePerformanceResponse {
  model_id: string;
  metrics: Record<string, number>;
  slices: Array<{
    name: string;
    metrics: Record<string, number>;
  }>;
  summary: string;
}
