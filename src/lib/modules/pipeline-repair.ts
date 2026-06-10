import { MitigationIssue } from "../types";

export class PipelineRepairModule {
  generateSQLPatch(issues: MitigationIssue[]): string {
    const patches: string[] = [];
    patches.push("-- BiasGuard: Data Pipeline SQL Patch");
    patches.push(`-- Generated: ${new Date().toISOString()}`);
    patches.push("");

    if (issues.some((i) => i.issue_type === "bias")) {
      patches.push("-- Add fairness monitoring table");
      patches.push(`
CREATE TABLE IF NOT EXISTS fairness_audit (
  id BIGSERIAL PRIMARY KEY,
  model_id VARCHAR(255) NOT NULL,
  slice_name VARCHAR(255) NOT NULL,
  metric_name VARCHAR(255) NOT NULL,
  metric_value DOUBLE PRECISION NOT NULL,
  baseline_value DOUBLE PRECISION NOT NULL,
  difference DOUBLE PRECISION GENERATED ALWAYS AS (metric_value - baseline_value) STORED,
  flagged BOOLEAN DEFAULT FALSE,
  detected_at TIMESTAMPTZ DEFAULT NOW(),
  mitigated BOOLEAN DEFAULT FALSE
);

CREATE INDEX IF NOT EXISTS idx_fairness_audit_model ON fairness_audit(model_id);
CREATE INDEX IF NOT EXISTS idx_fairness_audit_flagged ON fairness_audit(flagged) WHERE flagged = TRUE;
`);
    }

    if (issues.some((i) => i.issue_type === "drift")) {
      patches.push("-- Add drift monitoring table");
      patches.push(`
CREATE TABLE IF NOT EXISTS drift_log (
  id BIGSERIAL PRIMARY KEY,
  model_id VARCHAR(255) NOT NULL,
  feature_name VARCHAR(255) NOT NULL,
  drift_score DOUBLE PRECISION NOT NULL,
  threshold DOUBLE PRECISION NOT NULL,
  drifted BOOLEAN NOT NULL,
  detected_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_drift_log_drifted ON drift_log(drifted) WHERE drifted = TRUE;
`);
    }

    return patches.join("\n");
  }

  generateDBTModelUpdate(): string {
    return `# BiasGuard: dbt Model Update
{{
  config(
    materialized='incremental',
    unique_key='id',
    on_schema_change='append_new_columns'
  )
}}

SELECT
  id,
  model_id,
  slice_name,
  metric_name,
  metric_value,
  baseline_value,
  metric_value - baseline_value AS difference,
  CASE
    WHEN ABS(metric_value - baseline_value) > 0.1 THEN TRUE
    ELSE FALSE
  END AS flagged,
  detected_at
FROM {{ source('ml_metrics', 'fairness_raw') }}
`;
  }
}
