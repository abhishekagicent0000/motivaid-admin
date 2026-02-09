import { NextRequest, NextResponse } from "next/server";
import { getUserConnections } from "@/lib/user-connections";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = searchParams.get("limit") || "100";
    const connections = await getUserConnections(Number(limit));
    return NextResponse.json(connections);
  } catch (error: unknown) {
    console.error("Error fetching user connections:", error);
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 500 }
    );
  }
}
