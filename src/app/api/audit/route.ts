import { NextRequest, NextResponse } from "next/server";
import { BiasGuardAgent } from "@/lib/agent/orchestrator";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { modelId, sensitiveAttributes, options } = body;

    if (!modelId) {
      return NextResponse.json(
        { error: "modelId is required" },
        { status: 400 }
      );
    }

    const agent = new BiasGuardAgent();
    const plan = agent.createPlan("full_audit", options?.modules ?? ["auto-doc", "viz"]);

    const result = await agent.executePlan(
      plan,
      modelId,
      sensitiveAttributes ?? ["gender", "age_group", "region"],
      {
        startTime: options?.startTime,
        endTime: options?.endTime,
        generateSQL: options?.generateSQL ?? true,
        generatePipelineUpdates: options?.generatePipelineUpdates ?? true,
      }
    );

    return NextResponse.json({
      success: true,
      audit: result.optional.audit_report,
      result,
    });
  } catch (error) {
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 500 }
    );
  }
}
