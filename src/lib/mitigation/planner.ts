import { MitigationPlan, MitigationIssue, BiasReport, DriftReport, AnomalyReport } from "../types";

export class MitigationPlanner {
  generatePlan(
    biasReport: BiasReport | null,
    driftReport: DriftReport | null,
    anomalyReport: AnomalyReport | null
  ): MitigationPlan {
    const issues: MitigationIssue[] = [];

    if (biasReport) {
      issues.push(...this.generateBiasMitigations(biasReport));
    }
    if (driftReport) {
      issues.push(...this.generateDriftMitigations(driftReport));
    }
    if (anomalyReport) {
      issues.push(...this.generateAnomalyMitigations(anomalyReport));
    }

    issues.sort((a, b) => a.priority - b.priority);

    const generatedCode = this.generatePreprocessingCode(issues);
    const summary = this.generateSummary(issues);

    return { issues, generated_code: generatedCode, summary };
  }

  private generateBiasMitigations(biasReport: BiasReport): MitigationIssue[] {
    const issues: MitigationIssue[] = [];
    const problematic = biasReport.problematic_slices;

    if (problematic.length > 0) {
      const actions: string[] = [
        `Apply reweighing or resampling to balance "${problematic.join(", ")}" slices`,
        "Consider adversarial debiasing techniques",
        "Review feature engineering for proxy variables",
        "Apply fairness constraints during training",
      ];

      if (biasReport.metrics.disparate_impact !== undefined) {
        const di = biasReport.metrics.disparate_impact;
        if (di < 0.8 || di > 1.25) {
          actions.unshift("Investigate features with strong correlation to sensitive attributes");
        }
      }

      issues.push({
        issue_type: "bias",
        description: `Demographic bias detected across ${problematic.length} slice(s)`,
        severity: problematic.length > 3 ? "high" : problematic.length > 1 ? "medium" : "low",
        recommended_actions: actions,
        priority: 1,
      });
    }

    return issues;
  }

  private generateDriftMitigations(driftReport: DriftReport): MitigationIssue[] {
    const issues: MitigationIssue[] = [];
    const driftedFeatures = driftReport.root_cause_features;

    if (driftedFeatures.length > 0) {
      issues.push({
        issue_type: "drift",
        description: `Feature drift detected in ${driftedFeatures.length} feature(s): ${driftedFeatures.slice(0, 5).join(", ")}${driftedFeatures.length > 5 ? ` +${driftedFeatures.length - 5} more` : ""}`,
        severity: driftedFeatures.length > 5 ? "high" : driftedFeatures.length > 2 ? "medium" : "low",
        recommended_actions: [
          "Retrain model with recent data",
          "Apply feature scaling or normalization",
          "Implement periodic retraining pipeline",
          "Monitor drift thresholds and alert on breach",
          ...(driftedFeatures.length > 0
            ? [`Investigate root cause of drift in: ${driftedFeatures.slice(0, 3).join(", ")}`]
            : []),
        ],
        priority: 2,
      });
    }

    if (driftReport.data_quality_issues.length > 0) {
      issues.push({
        issue_type: "data_quality",
        description: `${driftReport.data_quality_issues.length} data quality issue(s) detected`,
        severity: driftReport.data_quality_issues.some((d) => d.severity === "high")
          ? "high"
          : "medium",
        recommended_actions: [
          "Validate data pipeline integrity",
          "Check for missing or corrupted values",
          "Verify schema consistency",
        ],
        priority: 3,
      });
    }

    return issues;
  }

  private generateAnomalyMitigations(anomalyReport: AnomalyReport): MitigationIssue[] {
    const issues: MitigationIssue[] = [];

    if (anomalyReport.outliers.length > 0) {
      issues.push({
        issue_type: "anomaly",
        description: `${anomalyReport.outliers.length} outlier(s) detected (instability score: ${anomalyReport.instability_score.toFixed(2)})`,
        severity: anomalyReport.instability_score > 0.7 ? "high" : anomalyReport.instability_score > 0.4 ? "medium" : "low",
        recommended_actions: [
          "Review outlier data points for data entry errors",
          "Consider robust scaling or winsorization",
          "Implement anomaly alerting system",
          "Investigate root cause of instability",
        ],
        priority: anomalyReport.spikes.length > 0 ? 1 : 3,
      });
    }

    return issues;
  }

  private generatePreprocessingCode(issues: MitigationIssue[]): string {
    const codeSections: string[] = [];
    codeSections.push(`# BiasGuard Mitigation: Preprocessing Fixes`);
    codeSections.push(`# Generated: ${new Date().toISOString()}`);
    codeSections.push("");

    const hasBiasIssue = issues.some((i) => i.issue_type === "bias");
    const hasDriftIssue = issues.some((i) => i.issue_type === "drift");
    const hasAnomalyIssue = issues.some((i) => i.issue_type === "anomaly");

    if (hasBiasIssue) {
      codeSections.push(`# === Bias Mitigation: Reweighing ===`);
      codeSections.push(`import pandas as pd`);
      codeSections.push(`import numpy as np`);
      codeSections.push(``);
      codeSections.push(`def apply_reweighing(df: pd.DataFrame, sensitive_col: str, target_col: str) -> pd.DataFrame:`);
      codeSections.push(`    """Apply reweighing to mitigate demographic bias."""`);
      codeSections.push(`    from sklearn.utils.class_weight import compute_sample_weight`);
      codeSections.push(`    weights = compute_sample_weight(class_weight="balanced", y=df[sensitive_col])`);
      codeSections.push(`    df["sample_weight"] = weights`);
      codeSections.push(`    return df`);
      codeSections.push(``);
    }

    if (hasDriftIssue) {
      codeSections.push(`# === Drift Mitigation: Feature Scaling ===`);
      codeSections.push(`def apply_drift_correction(df: pd.DataFrame, drift_cols: list[str]) -> pd.DataFrame:`);
      codeSections.push(`    """Apply robust scaling to drifted features."""`);
      codeSections.push(`    from sklearn.preprocessing import RobustScaler`);
      codeSections.push(`    scaler = RobustScaler(quantile_range=(5, 95))`);
      codeSections.push(`    df[drift_cols] = scaler.fit_transform(df[drift_cols])`);
      codeSections.push(`    return df`);
      codeSections.push(``);
    }

    if (hasAnomalyIssue) {
      codeSections.push(`# === Anomaly Mitigation: Outlier Clipping ===`);
      codeSections.push(`def clip_outliers(df: pd.DataFrame, cols: list[str], threshold: float = 3.0) -> pd.DataFrame:`);
      codeSections.push(`    """Clip outliers beyond z-score threshold."""`);
      codeSections.push(`    from scipy import stats`);
      codeSections.push(`    z_scores = np.abs(stats.zscore(df[cols]))`);
      codeSections.push(`    df[cols] = df[cols].mask(z_scores > threshold, df[cols].median())`);
      codeSections.push(`    return df`);
      codeSections.push(``);
    }

    codeSections.push(`# === Main Pipeline ===`);
    codeSections.push(`def preprocess_pipeline(df: pd.DataFrame, config: dict) -> pd.DataFrame:`);
    codeSections.push(`    """Complete preprocessing pipeline with all mitigations."""`);
    if (hasBiasIssue) {
      codeSections.push(`    if "sensitive_col" in config:`);
      codeSections.push(`        df = apply_reweighing(df, config["sensitive_col"], config["target_col"])`);
    }
    if (hasDriftIssue) {
      codeSections.push(`    if "drift_cols" in config:`);
      codeSections.push(`        df = apply_drift_correction(df, config["drift_cols"])`);
    }
    if (hasAnomalyIssue) {
      codeSections.push(`    if "anomaly_cols" in config:`);
      codeSections.push(`        df = clip_outliers(df, config["anomaly_cols"], config.get("z_threshold", 3.0))`);
    }
    codeSections.push(`    return df`);
    codeSections.push(``);

    return codeSections.join("\n");
  }

  private generateSummary(issues: MitigationIssue[]): string {
    if (issues.length === 0) return "No issues detected. Model appears healthy.";
    const biasIssues = issues.filter((i) => i.issue_type === "bias").length;
    const driftIssues = issues.filter((i) => i.issue_type === "drift").length;
    const anomalyIssues = issues.filter((i) => i.issue_type === "anomaly").length;
    const dataQualityIssues = issues.filter((i) => i.issue_type === "data_quality").length;
    const highSeverity = issues.filter((i) => i.severity === "high").length;

    return [
      `Found ${issues.length} issue(s) requiring attention:`,
      ...(biasIssues > 0 ? [`- ${biasIssues} bias issue(s)`] : []),
      ...(driftIssues > 0 ? [`- ${driftIssues} drift issue(s)`] : []),
      ...(anomalyIssues > 0 ? [`- ${anomalyIssues} anomaly issue(s)`] : []),
      ...(dataQualityIssues > 0 ? [`- ${dataQualityIssues} data quality issue(s)`] : []),
      ...(highSeverity > 0
        ? [`${highSeverity} high-severity issue(s) require immediate action.`]
        : ["All issues are manageable with standard mitigation strategies."]),
    ].join("\n");
  }

  generateSQLPatches(issues: MitigationIssue[]): string {
    const patches: string[] = [];
    patches.push("-- BiasGuard SQL Patches for Data Pipeline");
    patches.push(`-- Generated: ${new Date().toISOString()}`);
    patches.push("");

    const biasIssue = issues.find((i) => i.issue_type === "bias");
    if (biasIssue) {
      patches.push("-- Create fairness metrics monitoring table");
      patches.push(`CREATE TABLE IF NOT EXISTS bias_audit_log (`);
      patches.push(`  id SERIAL PRIMARY KEY,`);
      patches.push(`  model_id VARCHAR(255) NOT NULL,`);
      patches.push(`  slice_name VARCHAR(255) NOT NULL,`);
      patches.push(`  metric_name VARCHAR(255) NOT NULL,`);
      patches.push(`  metric_value FLOAT NOT NULL,`);
      patches.push(`  baseline_value FLOAT NOT NULL,`);
      patches.push(`  flagged BOOLEAN DEFAULT FALSE,`);
      patches.push(`  detected_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP`);
      patches.push(`);`);
      patches.push("");
    }

    return patches.join("\n");
  }

  generatePipelineUpdates(issues: MitigationIssue[]): string {
    const updates: string[] = [];
    updates.push("# BiasGuard Pipeline Configuration Update");
    updates.push(`# Generated: ${new Date().toISOString()}`);
    updates.push("");

    updates.push("model_training:");
    updates.push("  fairness_constraints:");
    updates.push("    enabled: true");
    updates.push("    method: reweighing");
    if (issues.some((i) => i.issue_type === "drift")) {
      updates.push("  drift_monitoring:");
      updates.push("    enabled: true");
      updates.push("    threshold: 0.1");
      updates.push("    alert_on_drift: true");
    }
    if (issues.some((i) => i.issue_type === "anomaly")) {
      updates.push("  anomaly_detection:");
      updates.push("    enabled: true");
      updates.push("    sensitivity: 3.0");
      updates.push("    auto_clip: true");
    }

    return updates.join("\n");
  }
}
