import { NextRequest, NextResponse } from "next/server";
import { getFieldsOfStudy, createFieldOfStudy } from "@/lib/masters";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = searchParams.get("limit") || "100";
    const rows = await getFieldsOfStudy(Number(limit));
    return NextResponse.json(rows);
  } catch (error: any) {
    console.error("Error fetching fields:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { field_name } = body;
    if (!field_name || !field_name.trim()) {
      return NextResponse.json(
        { error: "Field name is required" },
        { status: 400 }
      );
    }
    const result = await createFieldOfStudy(field_name);
    return NextResponse.json(result, { status: 201 });
  } catch (error: any) {
    console.error("Error creating field:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
