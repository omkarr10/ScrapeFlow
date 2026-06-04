import { NextRequest, NextResponse } from "next/server";
import { processScheduledWorkflows } from "@/modules/workflows/server/services/scheduled-workflow";

// Extend Vercel function timeout (Pro plan: up to 300s, Hobby: max 10s)
export const maxDuration = 300;

export async function GET(request: NextRequest) {
  try {
    // Validate cron secret
    const cronSecret = request.headers.get("x-cron-secret");
    const expectedSecret = process.env.CRON_SECRET;

    if (!expectedSecret) {
      console.error("CRON_SECRET environment variable not set");
      return NextResponse.json(
        { error: "Server configuration error" },
        { status: 500 }
      );
    }

    if (cronSecret !== expectedSecret) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const result = await processScheduledWorkflows();

    return NextResponse.json({
      success: true,
      message: `Processed ${result.processed} scheduled workflow(s)`,
      timestamp: new Date().toISOString(),
      results: result.results,
    });
  } catch (error) {
    console.error("Cron workflow execution error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Internal server error",
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  return GET(request);
}
