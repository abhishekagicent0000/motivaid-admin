import { NextRequest, NextResponse } from "next/server";
import {
  getCollegeJourneyStageById,
  updateCollegeJourneyStage,
  deleteCollegeJourneyStage,
} from "@/lib/masters";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const stageId = Number(id);

    if (isNaN(stageId)) {
      return NextResponse.json({ error: "Invalid stage ID" }, { status: 400 });
    }

    const stage = await getCollegeJourneyStageById(stageId);

    if (!stage) {
      return NextResponse.json({ error: "Stage not found" }, { status: 404 });
    }

    return NextResponse.json(stage);
  } catch (error: any) {
    console.error("Error fetching college journey stage:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const stageId = Number(id);
    const body = await request.json();
    const { stage_name, description } = body;

    if (isNaN(stageId)) {
      return NextResponse.json({ error: "Invalid stage ID" }, { status: 400 });
    }

    if (!stage_name || !stage_name.trim()) {
      return NextResponse.json(
        { error: "Stage name is required" },
        { status: 400 }
      );
    }

    const result = await updateCollegeJourneyStage(
      stageId,
      stage_name,
      description
    );
    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Error updating college journey stage:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const stageId = Number(id);

    if (isNaN(stageId)) {
      return NextResponse.json({ error: "Invalid stage ID" }, { status: 400 });
    }

    const result = await deleteCollegeJourneyStage(stageId);
    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Error deleting college journey stage:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
