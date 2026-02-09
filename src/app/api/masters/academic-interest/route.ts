import { NextRequest, NextResponse } from "next/server";
import {
  getAcademicInterestById,
  createAcademicInterest,
  updateAcademicInterest,
  deleteAcademicInterest,
  getAcademicInterests,
} from "@/lib/masters";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = searchParams.get("limit") || "100";

    const interests = await getAcademicInterests(Number(limit));
    return NextResponse.json(interests);
  } catch (error: any) {
    console.error("Error fetching academic interests:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { interest_name } = body;

    if (!interest_name || !interest_name.trim()) {
      return NextResponse.json(
        { error: "Interest name is required" },
        { status: 400 }
      );
    }

    const result = await createAcademicInterest(interest_name);
    return NextResponse.json(result, { status: 201 });
  } catch (error: any) {
    console.error("Error creating academic interest:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
