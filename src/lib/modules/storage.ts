export class StorageModule {
  generatePostgresSchema(): string {
    return `
-- BiasGuard PostgreSQL Schema
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS biasguard_analyses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  model_id VARCHAR(255) NOT NULL,
  analysis_type VARCHAR(50) NOT NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'completed',
  summary TEXT,
  detailed_result JSONB NOT NULL,
  issues_detected JSONB DEFAULT '[]',
  recommended_fixes JSONB DEFAULT '[]',
  generated_code TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS biasguard_bias_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  analysis_id UUID NOT NULL REFERENCES biasguard_analyses(id) ON DELETE CASCADE,
  overall_status VARCHAR(10) NOT NULL,
  metrics JSONB NOT NULL,
  slices JSONB NOT NULL,
  problematic_slices JSONB DEFAULT '[]',
  root_causes JSONB DEFAULT '[]',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS biasguard_drift_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  analysis_id UUID NOT NULL REFERENCES biasguard_analyses(id) ON DELETE CASCADE,
  overall_status VARCHAR(10) NOT NULL,
  prediction_drift JSONB DEFAULT '[]',
  feature_drift JSONB DEFAULT '[]',
  data_quality_issues JSONB DEFAULT '[]',
  root_cause_features JSONB DEFAULT '[]',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS biasguard_anomaly_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  analysis_id UUID NOT NULL REFERENCES biasguard_analyses(id) ON DELETE CASCADE,
  overall_status VARCHAR(10) NOT NULL,
  outliers JSONB DEFAULT '[]',
  spikes JSONB DEFAULT '[]',
  instability_score DOUBLE PRECISION,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_analyses_model ON biasguard_analyses(model_id);
CREATE INDEX idx_analyses_created ON biasguard_analyses(created_at DESC);
`;
  }

  generateSurrealQLSchema(): string {
    return `
-- BiasGuard SurrealDB Schema
DEFINE NAMESPACE biasguard;
DEFINE DATABASE biasguard;

DEFINE TABLE analysis SCHEMAFULL;
DEFINE FIELD model_id ON analysis TYPE string;
DEFINE FIELD analysis_type ON analysis TYPE string;
DEFINE FIELD status ON analysis TYPE string;
DEFINE FIELD summary ON analysis TYPE string;
DEFINE FIELD detailed_result ON analysis TYPE object;
DEFINE FIELD issues_detected ON analysis TYPE array;
DEFINE FIELD recommended_fixes ON analysis TYPE array;
DEFINE FIELD generated_code ON analysis TYPE string;
DEFINE FIELD created_at ON analysis TYPE datetime DEFAULT time::now();

DEFINE TABLE bias_report SCHEMAFULL;
DEFINE FIELD analysis_id ON bias_report TYPE record(analysis);
DEFINE FIELD overall_status ON bias_report TYPE string;
DEFINE FIELD metrics ON bias_report TYPE object;
DEFINE FIELD slices ON bias_report TYPE array;
DEFINE FIELD problematic_slices ON bias_report TYPE array;
DEFINE FIELD root_causes ON bias_report TYPE array;

DEFINE TABLE drift_report SCHEMAFULL;
DEFINE FIELD analysis_id ON drift_report TYPE record(analysis);
DEFINE FIELD overall_status ON drift_report TYPE string;
DEFINE FIELD prediction_drift ON drift_report TYPE array;
DEFINE FIELD feature_drift ON drift_report TYPE array;
DEFINE FIELD data_quality_issues ON drift_report TYPE array;
DEFINE FIELD root_cause_features ON drift_report TYPE array;

DEFINE TABLE anomaly_report SCHEMAFULL;
DEFINE FIELD analysis_id ON anomaly_report TYPE record(analysis);
DEFINE FIELD overall_status ON anomaly_report TYPE string;
DEFINE FIELD outliers ON anomaly_report TYPE array;
DEFINE FIELD spikes ON anomaly_report TYPE array;
DEFINE FIELD instability_score ON anomaly_report TYPE number;
`;
  }

  generateInsertQuery(analysisResult: unknown): string {
    const jsonStr = JSON.stringify(analysisResult).replace(/'/g, "''");
    return `INSERT INTO biasguard_analyses (analysis_type, model_id, status, summary, detailed_result, issues_detected, recommended_fixes, generated_code)
VALUES ('full_audit', 'model_id_placeholder', 'completed', 'Audit completed',
  '${jsonStr}'::jsonb,
  '[]'::jsonb,
  '[]'::jsonb,
  '-- generated code here'
);
`;
  }
}
