import { NextRequest, NextResponse } from "next/server";
import { BiasGuardAgent } from "@/lib/agent/orchestrator";
import { ModelMetrics } from "@/lib/modules/multi-model";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { models } = body;

    if (!models || !Array.isArray(models) || models.length < 2) {
      return NextResponse.json(
        { error: "At least two models are required for comparison" },
        { status: 400 }
      );
    }

    for (const model of models) {
      if (!model.name || !model.metrics) {
        return NextResponse.json(
          { error: "Each model must have a name and metrics object" },
          { status: 400 }
        );
      }
    }

    const agent = new BiasGuardAgent();
    const result = await agent.compareModels(models as ModelMetrics[]);

    return NextResponse.json({
      success: true,
      comparison: result.optional.multi_model_comparison,
      result,
    });
  } catch (error) {
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 500 }
    );
  }
}
