import { NextRequest, NextResponse } from "next/server";
import { getSchools, createSchool } from "@/lib/masters";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = searchParams.get("limit") || "100";
    const rows = await getSchools(Number(limit));
    return NextResponse.json(rows);
  } catch (error: any) {
    console.error("Error fetching schools:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { school_name, address, city, state } = body;
    if (!school_name || !school_name.trim()) {
      return NextResponse.json(
        { error: "School name is required" },
        { status: 400 }
      );
    }
    const result = await createSchool(
      school_name,
      address || "",
      city || "",
      state || ""
    );
    return NextResponse.json(result, { status: 201 });
  } catch (error: any) {
    console.error("Error creating school:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
