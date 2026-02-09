import { NextRequest, NextResponse } from "next/server";
import {
  getCommunicationPreferenceById,
  updateCommunicationPreference,
  deleteCommunicationPreference,
} from "@/lib/masters";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const prefId = Number(id);
    if (isNaN(prefId))
      return NextResponse.json({ error: "Invalid id" }, { status: 400 });
    const pref = await getCommunicationPreferenceById(prefId);
    if (!pref)
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json(pref);
  } catch (error: any) {
    console.error("Error fetching preference:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const prefId = Number(id);
    const body = await request.json();
    const { preference_name } = body;
    if (isNaN(prefId))
      return NextResponse.json({ error: "Invalid id" }, { status: 400 });
    if (!preference_name || !preference_name.trim())
      return NextResponse.json(
        { error: "Preference name is required" },
        { status: 400 }
      );
    const result = await updateCommunicationPreference(prefId, preference_name);
    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Error updating preference:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const prefId = Number(id);
    if (isNaN(prefId))
      return NextResponse.json({ error: "Invalid id" }, { status: 400 });
    const result = await deleteCommunicationPreference(prefId);
    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Error deleting preference:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
