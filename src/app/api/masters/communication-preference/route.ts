import { NextRequest, NextResponse } from "next/server";
import {
  getCommunicationPreferences,
  createCommunicationPreference,
} from "@/lib/masters";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = searchParams.get("limit") || "100";
    const prefs = await getCommunicationPreferences(Number(limit));
    return NextResponse.json(prefs);
  } catch (error: any) {
    console.error("Error fetching communication preferences:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { preference_name } = body;
    if (!preference_name || !preference_name.trim()) {
      return NextResponse.json(
        { error: "Preference name is required" },
        { status: 400 }
      );
    }
    const result = await createCommunicationPreference(preference_name);
    return NextResponse.json(result, { status: 201 });
  } catch (error: any) {
    console.error("Error creating communication preference:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
