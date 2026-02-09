import { NextRequest, NextResponse } from "next/server";
import {
  getCollegeJourneyStageById,
  createCollegeJourneyStage,
  updateCollegeJourneyStage,
  deleteCollegeJourneyStage,
  getCollegeJourneyStages,
} from "@/lib/masters";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = searchParams.get("limit") || "100";

    const stages = await getCollegeJourneyStages(Number(limit));
    return NextResponse.json(stages);
  } catch (error: any) {
    console.error("Error fetching college journey stages:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { stage_name, description } = body;

    if (!stage_name || !stage_name.trim()) {
      return NextResponse.json(
        { error: "Stage name is required" },
        { status: 400 }
      );
    }

    const result = await createCollegeJourneyStage(stage_name, description);
    return NextResponse.json(result, { status: 201 });
  } catch (error: any) {
    console.error("Error creating college journey stage:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
