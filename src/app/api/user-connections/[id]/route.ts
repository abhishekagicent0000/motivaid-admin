import { NextRequest, NextResponse } from "next/server";
import { getUserConnectionById } from "@/lib/user-connections";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const [sentTo, sentBy] = id.split("-").map(Number);

    if (isNaN(sentTo) || isNaN(sentBy)) {
      return NextResponse.json(
        { error: "Invalid connection ID format" },
        { status: 400 }
      );
    }

    const connection = await getUserConnectionById(sentTo, sentBy);
    if (!connection) {
      return NextResponse.json(
        { error: "Connection not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(connection);
  } catch (error: unknown) {
    console.error("Error fetching user connection:", error);
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 500 }
    );
  }
}
