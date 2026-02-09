import { NextRequest, NextResponse } from "next/server";
import { getCounselorServices, createCounselorService } from "@/lib/masters";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = searchParams.get("limit") || "100";
    const rows = await getCounselorServices(Number(limit));
    return NextResponse.json(rows);
  } catch (error: any) {
    console.error("Error fetching counselor services:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { service_name } = body;
    if (!service_name || !service_name.trim()) {
      return NextResponse.json(
        { error: "Service name is required" },
        { status: 400 }
      );
    }
    const result = await createCounselorService(service_name);
    return NextResponse.json(result, { status: 201 });
  } catch (error: any) {
    console.error("Error creating counselor service:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
