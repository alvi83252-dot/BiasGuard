import { AuditReport, BiasReport, DriftReport, AnomalyReport } from "../types";

export class AutoDocumentationModule {
  generateAuditReport(
    biasReport: BiasReport | null,
    driftReport: DriftReport | null,
    anomalyReport: AnomalyReport | null
  ): AuditReport {
    const sections: AuditReport["sections"] = [];

    if (biasReport) {
      sections.push({
        heading: "Bias & Fairness Analysis",
        findings: [
          `Overall status: ${biasReport.overall_status}`,
          `${biasReport.slices.length} slice(s) evaluated`,
          `${biasReport.problematic_slices.length} problematic slice(s) flagged`,
          ...biasReport.root_causes,
        ],
        status: biasReport.overall_status,
      });
    }

    if (driftReport) {
      sections.push({
        heading: "Drift Detection",
        findings: [
          `Overall status: ${driftReport.overall_status}`,
          `${driftReport.feature_drift.length} feature(s) analyzed`,
          `${driftReport.root_cause_features.length} drifted feature(s) detected`,
          ...driftReport.data_quality_issues.map(
            (i) => `[${i.severity}] ${i.issue}`
          ),
        ],
        status: driftReport.overall_status,
      });
    }

    if (anomalyReport) {
      sections.push({
        heading: "Anomaly Detection",
        findings: [
          `Overall status: ${anomalyReport.overall_status}`,
          `${anomalyReport.outliers.length} outlier(s) detected`,
          `Instability score: ${anomalyReport.instability_score.toFixed(4)}`,
          ...anomalyReport.spikes.map(
            (s) => `[${s.severity}] Spike in "${s.metric}" at ${s.timestamp}`
          ),
        ],
        status: anomalyReport.overall_status,
      });
    }

    const verdicts = sections.map((s) => s.status);
    const overallVerdict = verdicts.every((v) => v === "pass")
      ? "PASS - Model is healthy"
      : verdicts.some((v) => v === "fail")
        ? "FAIL - Issues require immediate attention"
        : "WARN - Some issues detected, monitor closely";

    return {
      title: "ML Model Audit Report",
      generated_at: new Date().toISOString(),
      sections,
      overall_verdict: overallVerdict,
    };
  }
}
