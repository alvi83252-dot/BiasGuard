import { NextRequest, NextResponse } from "next/server";
import { BiasGuardAgent } from "@/lib/agent/orchestrator";
import { AnalysisType } from "@/lib/types";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { modelId, analysisType, sensitiveAttributes, options } = body;

    if (!modelId) {
      return NextResponse.json(
        { error: "modelId is required" },
        { status: 400 }
      );
    }

    if (!analysisType || !["bias", "drift", "anomaly", "full_audit", "compare"].includes(analysisType)) {
      return NextResponse.json(
        { error: "analysisType must be one of: bias, drift, anomaly, full_audit, compare" },
        { status: 400 }
      );
    }

    const agent = new BiasGuardAgent();
    const plan = agent.createPlan(analysisType as AnalysisType, options?.modules);

    const result = await agent.executePlan(
      plan,
      modelId,
      sensitiveAttributes ?? ["gender", "age_group", "region"],
      {
        startTime: options?.startTime,
        endTime: options?.endTime,
        generateSQL: options?.generateSQL ?? false,
        generatePipelineUpdates: options?.generatePipelineUpdates ?? false,
        existingCode: options?.existingCode,
        refactorIssues: options?.refactorIssues,
      }
    );

    return NextResponse.json({
      success: true,
      plan: {
        steps: plan.steps.map((s) => ({
          id: s.id,
          name: s.name,
          status: s.status,
        })),
      },
      result,
    });
  } catch (error) {
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 500 }
    );
  }
}
