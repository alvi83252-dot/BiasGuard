export interface BiasReport {
  overall_status: "pass" | "warn" | "fail";
  metrics: {
    demographic_parity?: number;
    equal_opportunity?: number;
    disparate_impact?: number;
    accuracy_parity?: number;
  };
  slices: SliceComparison[];
  problematic_slices: string[];
  root_causes: string[];
  summary: string;
}

export interface SliceComparison {
  slice_name: string;
  metric_name: string;
  value: number;
  baseline_value: number;
  difference: number;
  flagged: boolean;
}

export interface DriftReport {
  overall_status: "pass" | "warn" | "fail";
  prediction_drift: DriftMetric[];
  feature_drift: DriftMetric[];
  data_quality_issues: DataQualityIssue[];
  root_cause_features: string[];
  summary: string;
}

export interface DriftMetric {
  feature_name: string;
  drift_score: number;
  threshold: number;
  drifted: boolean;
  distribution_change?: string;
}

export interface DataQualityIssue {
  issue: string;
  severity: "low" | "medium" | "high";
  details: string;
}

export interface AnomalyReport {
  overall_status: "pass" | "warn" | "fail";
  outliers: Outlier[];
  spikes: Spike[];
  instability_score: number;
  summary: string;
}

export interface Outlier {
  id?: string;
  feature: string;
  value: number;
  z_score: number;
  description: string;
}

export interface Spike {
  timestamp: string;
  metric: string;
  value: number;
  expected_range: [number, number];
  severity: "low" | "medium" | "high";
}

export interface MitigationPlan {
  issues: MitigationIssue[];
  generated_code: string;
  sql_patches?: string;
  pipeline_updates?: string;
  summary: string;
}

export interface MitigationIssue {
  issue_type: "bias" | "drift" | "anomaly" | "data_quality";
  description: string;
  severity: "low" | "medium" | "high";
  recommended_actions: string[];
  priority: number;
}

export interface AnalysisResult {
  summary: string;
  issues_detected: string[];
  bias_report: BiasReport | null;
  drift_report: DriftReport | null;
  anomaly_report: AnomalyReport | null;
  recommended_fixes: string[];
  generated_code: string;
  optional: OptionalOutputs;
}

export interface OptionalOutputs {
  visualizations?: VisualizationData;
  sql_patches?: string;
  pipeline_updates?: string;
  storage_queries?: string;
  multi_model_comparison?: MultiModelComparison;
  audit_report?: AuditReport;
}

export interface VisualizationData {
  charts: ChartData[];
  tables: TableData[];
}

export interface ChartData {
  type: "bar" | "line" | "histogram" | "confusion_matrix";
  title: string;
  labels: string[];
  datasets: { label: string; data: number[]; color?: string }[];
}

export interface TableData {
  title: string;
  headers: string[];
  rows: string[][];
}

export interface AuditReport {
  title: string;
  generated_at: string;
  sections: AuditSection[];
  overall_verdict: string;
}

export interface AuditSection {
  heading: string;
  findings: string[];
  status: "pass" | "warn" | "fail";
}

export interface MultiModelComparison {
  models: string[];
  metrics: Record<string, Record<string, number>>;
  fairness_ranking: string[];
  stability_ranking: string[];
  recommendation: string;
}

export interface DatasetMetadata {
  name: string;
  rows: number;
  columns: ColumnMetadata[];
  target_column?: string;
  sensitive_attributes?: string[];
  timestamp_column?: string;
}

export interface ColumnMetadata {
  name: string;
  type: "numeric" | "categorical" | "text" | "datetime" | "boolean";
  nullable: boolean;
  distinct_values?: number;
}

export interface AgentPlan {
  steps: AgentStep[];
  current_step: number;
  status: "planning" | "executing" | "completed" | "error";
}

export interface AgentStep {
  id: string;
  name: string;
  description: string;
  status: "pending" | "in_progress" | "completed" | "error";
  result?: unknown;
}

export type AnalysisType = "bias" | "drift" | "anomaly" | "full_audit" | "compare";
