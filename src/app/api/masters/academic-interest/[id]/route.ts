import { NextRequest, NextResponse } from "next/server";
import {
  getAcademicInterestById,
  updateAcademicInterest,
  deleteAcademicInterest,
} from "@/lib/masters";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const interestId = Number(id);

    if (isNaN(interestId)) {
      return NextResponse.json(
        { error: "Invalid interest ID" },
        { status: 400 }
      );
    }

    const interest = await getAcademicInterestById(interestId);

    if (!interest) {
      return NextResponse.json(
        { error: "Interest not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(interest);
  } catch (error: any) {
    console.error("Error fetching academic interest:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const interestId = Number(id);
    const body = await request.json();
    const { interest_name } = body;

    if (isNaN(interestId)) {
      return NextResponse.json(
        { error: "Invalid interest ID" },
        { status: 400 }
      );
    }

    if (!interest_name || !interest_name.trim()) {
      return NextResponse.json(
        { error: "Interest name is required" },
        { status: 400 }
      );
    }

    const result = await updateAcademicInterest(interestId, interest_name);
    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Error updating academic interest:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const interestId = Number(id);

    if (isNaN(interestId)) {
      return NextResponse.json(
        { error: "Invalid interest ID" },
        { status: 400 }
      );
    }

    const result = await deleteAcademicInterest(interestId);
    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Error deleting academic interest:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
