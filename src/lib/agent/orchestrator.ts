import { ArizeMCPClient } from "../arize-mcp/client";
import { BiasAnalyzer } from "../bias/analyzer";
import { DriftDetector } from "../drift/detector";
import { AnomalyDetector } from "../anomaly/detector";
import { MitigationPlanner } from "../mitigation/planner";
import { AutoDocumentationModule } from "../modules/auto-doc";
import { PipelineRepairModule } from "../modules/pipeline-repair";
import { VisualizationModule } from "../modules/visualization";
import { StorageModule } from "../modules/storage";
import { AutoRefactorModule } from "../modules/auto-refactor";
import { MultiModelComparisonModule, ModelMetrics } from "../modules/multi-model";
import {
  AnalysisResult,
  AnalysisType,
  AgentPlan,
  AgentStep,
  BiasReport,
  DriftReport,
  AnomalyReport,
} from "../types";

export class BiasGuardAgent {
  private client: ArizeMCPClient;
  private biasAnalyzer: BiasAnalyzer;
  private driftDetector: DriftDetector;
  private anomalyDetector: AnomalyDetector;
  private mitigationPlanner: MitigationPlanner;
  private autoDoc: AutoDocumentationModule;
  private pipelineRepair: PipelineRepairModule;
  private visualization: VisualizationModule;
  private storage: StorageModule;
  private autoRefactor: AutoRefactorModule;
  private multiModel: MultiModelComparisonModule;

  constructor(client?: ArizeMCPClient) {
    this.client = client ?? new ArizeMCPClient();
    this.biasAnalyzer = new BiasAnalyzer(this.client);
    this.driftDetector = new DriftDetector(this.client);
    this.anomalyDetector = new AnomalyDetector(this.client);
    this.mitigationPlanner = new MitigationPlanner();
    this.autoDoc = new AutoDocumentationModule();
    this.pipelineRepair = new PipelineRepairModule();
    this.visualization = new VisualizationModule();
    this.storage = new StorageModule();
    this.autoRefactor = new AutoRefactorModule();
    this.multiModel = new MultiModelComparisonModule();
  }

  createPlan(analysisType: AnalysisType, extraOptions?: string[]): AgentPlan {
    const steps: AgentStep[] = [];

    steps.push({
      id: "validate",
      name: "Validate Dataset",
      description: "Validate input data and metadata",
      status: "pending",
    });

    if (analysisType === "bias" || analysisType === "full_audit") {
      steps.push({
        id: "upload",
        name: "Upload to Arize",
        description: "Upload or sync dataset to Arize via MCP",
        status: "pending",
      });
      steps.push({
        id: "bias_analysis",
        name: "Bias Analysis",
        description: "Query Arize for bias and fairness metrics across slices",
        status: "pending",
      });
    }

    if (analysisType === "drift" || analysisType === "full_audit") {
      steps.push({
        id: "drift_analysis",
        name: "Drift Detection",
        description: "Query Arize for prediction and feature drift",
        status: "pending",
      });
    }

    if (analysisType === "anomaly" || analysisType === "full_audit") {
      steps.push({
        id: "anomaly_analysis",
        name: "Anomaly Detection",
        description: "Query Arize for anomalies and instability",
        status: "pending",
      });
    }

    if (analysisType !== "compare") {
      steps.push({
        id: "mitigation",
        name: "Mitigation Planning",
        description: "Generate mitigation plan and code fixes",
        status: "pending",
      });
    }

    if (extraOptions?.includes("auto-doc") || analysisType === "full_audit") {
      steps.push({
        id: "auto_doc",
        name: "Auto-Documentation",
        description: "Generate audit report",
        status: "pending",
      });
    }

    if (extraOptions?.includes("viz")) {
      steps.push({
        id: "visualization",
        name: "Visualization",
        description: "Generate chart-ready JSON and tables",
        status: "pending",
      });
    }

    if (extraOptions?.includes("storage")) {
      steps.push({
        id: "storage",
        name: "Storage",
        description: "Generate database schemas and queries",
        status: "pending",
      });
    }

    steps.push({
      id: "output",
      name: "Structured Output",
      description: "Produce JSON output for dashboard",
      status: "pending",
    });

    return { steps, current_step: 0, status: "planning" };
  }

  async executePlan(
    plan: AgentPlan,
    modelId: string,
    sensitiveAttributes?: string[],
    options?: {
      startTime?: string;
      endTime?: string;
      generateSQL?: boolean;
      generatePipelineUpdates?: boolean;
      existingCode?: string;
      refactorIssues?: string[];
    }
  ): Promise<AnalysisResult> {
    plan.status = "executing";
    let biasReport: BiasReport | null = null;
    let driftReport: DriftReport | null = null;
    let anomalyReport: AnomalyReport | null = null;

    for (let i = 0; i < plan.steps.length; i++) {
      const step = plan.steps[i];
      step.status = "in_progress";
      plan.current_step = i;

      try {
        switch (step.id) {
          case "validate":
            step.result = { validated: true };
            break;

          case "upload":
            step.result = await this.client.uploadDataset({
              model_id: modelId,
              dataset_name: modelId,
              predictions: [],
            });
            break;

          case "bias_analysis":
            biasReport = await this.biasAnalyzer.analyze(
              modelId,
              sensitiveAttributes ?? ["gender", "age_group", "region"]
            );
            step.result = biasReport;
            break;

          case "drift_analysis":
            driftReport = await this.driftDetector.detect(
              modelId,
              undefined,
              options?.startTime,
              options?.endTime
            );
            step.result = driftReport;
            break;

          case "anomaly_analysis":
            anomalyReport = await this.anomalyDetector.detect(
              modelId,
              options?.startTime,
              options?.endTime
            );
            step.result = anomalyReport;
            break;

          case "mitigation": {
            const plan = this.mitigationPlanner.generatePlan(
              biasReport,
              driftReport,
              anomalyReport
            );
            if (options?.generateSQL) {
              plan.sql_patches = this.mitigationPlanner.generateSQLPatches(plan.issues);
            }
            if (options?.generatePipelineUpdates) {
              plan.pipeline_updates = this.mitigationPlanner.generatePipelineUpdates(plan.issues);
            }
            step.result = plan;
            break;
          }

          case "auto_doc": {
            const report = this.autoDoc.generateAuditReport(
              biasReport,
              driftReport,
              anomalyReport
            );
            step.result = report;
            break;
          }

          case "visualization": {
            const viz = this.visualization.generateVisualizations(
              biasReport,
              driftReport,
              anomalyReport
            );
            step.result = viz;
            break;
          }

          case "storage": {
            const schema = this.storage.generatePostgresSchema();
            const insertQuery = this.storage.generateInsertQuery({});
            step.result = { schema, insert_query: insertQuery };
            break;
          }

          case "output":
            step.result = { completed: true };
            break;
        }

        step.status = "completed";
      } catch (error) {
        step.status = "error";
        step.result = { error: (error as Error).message };
        plan.status = "error";
        throw error;
      }
    }

    plan.status = "completed";

    return this.buildAnalysisResult(
      biasReport,
      driftReport,
      anomalyReport,
      modelId,
      options
    );
  }

  async compareModels(models: ModelMetrics[]): Promise<AnalysisResult> {
    const comparison = this.multiModel.compare(models);

    return {
      summary: `Compared ${models.length} model(s): ${comparison.recommendation}`,
      issues_detected: [],
      bias_report: null,
      drift_report: null,
      anomaly_report: null,
      recommended_fixes: [comparison.recommendation],
      generated_code: "",
      optional: {
        multi_model_comparison: comparison,
      },
    };
  }

  private buildAnalysisResult(
    biasReport: BiasReport | null,
    driftReport: DriftReport | null,
    anomalyReport: AnomalyReport | null,
    modelId: string,
    options?: {
      generateSQL?: boolean;
      generatePipelineUpdates?: boolean;
      existingCode?: string;
      refactorIssues?: string[];
    }
  ): AnalysisResult {
    const mitigationPlan = this.mitigationPlanner.generatePlan(
      biasReport,
      driftReport,
      anomalyReport
    );

    const issuesDetected: string[] = [];
    if (biasReport?.problematic_slices.length) {
      issuesDetected.push(`Bias detected in ${biasReport.problematic_slices.length} slice(s)`);
    }
    if (anomalyReport?.outliers.length) {
      issuesDetected.push(`${anomalyReport.outliers.length} outlier(s) detected`);
    }
    if (driftReport?.root_cause_features.length) {
      issuesDetected.push(`Drift detected in ${driftReport.root_cause_features.length} feature(s)`);
    }

    const result: AnalysisResult = {
      summary: [
        `BiasGuard analysis for model "${modelId}"`,
        ...(biasReport ? [`Bias: ${biasReport.summary}`] : []),
        ...(driftReport ? [`Drift: ${driftReport.summary}`] : []),
        ...(anomalyReport ? [`Anomalies: ${anomalyReport.summary}`] : []),
        mitigationPlan.summary,
      ].join("\n"),
      issues_detected: issuesDetected,
      bias_report: biasReport,
      drift_report: driftReport,
      anomaly_report: anomalyReport,
      recommended_fixes: mitigationPlan.issues.map(
        (i) => `[${i.severity.toUpperCase()}] ${i.description}`
      ),
      generated_code: mitigationPlan.generated_code,
      optional: {},
    };

    result.optional.visualizations = this.visualization.generateVisualizations(
      biasReport,
      driftReport,
      anomalyReport
    );

    if (options?.generateSQL) {
      result.optional.sql_patches = mitigationPlan.sql_patches;
    }
    if (options?.generatePipelineUpdates) {
      result.optional.pipeline_updates = mitigationPlan.pipeline_updates;
    }

    result.optional.storage_queries = this.storage.generateInsertQuery(result);

    const auditReport = this.autoDoc.generateAuditReport(
      biasReport,
      driftReport,
      anomalyReport
    );
    result.optional.audit_report = auditReport;

    return result;
  }
}
