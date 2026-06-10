import { NextRequest, NextResponse } from "next/server";
import { ArizeMCPClient } from "@/lib/arize-mcp/client";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { modelId, datasetName, predictions, groundTruth, features } = body;

    if (!modelId || !predictions) {
      return NextResponse.json(
        { error: "modelId and predictions are required" },
        { status: 400 }
      );
    }

    const client = new ArizeMCPClient();
    const result = await client.uploadDataset({
      model_id: modelId,
      dataset_name: datasetName ?? modelId,
      predictions,
      ground_truth: groundTruth,
      features,
    });

    return NextResponse.json({
      success: true,
      dataset_id: result.dataset_id,
      status: result.status,
    });
  } catch (error) {
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 500 }
    );
  }
}
