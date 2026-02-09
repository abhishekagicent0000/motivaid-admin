import { NextRequest, NextResponse } from "next/server";
import { getStateById, updateState, deleteState } from "@/lib/masters";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const sid = Number(id);
    if (isNaN(sid))
      return NextResponse.json({ error: "Invalid id" }, { status: 400 });
    const item = await getStateById(sid);
    if (!item)
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json(item);
  } catch (error: any) {
    console.error("Error fetching state:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const sid = Number(id);
    if (isNaN(sid))
      return NextResponse.json({ error: "Invalid id" }, { status: 400 });
    const body = await request.json();
    const { name, is_active } = body;
    if (!name || !name.trim())
      return NextResponse.json({ error: "Name is required" }, { status: 400 });
    const val = is_active === undefined ? 1 : is_active ? 1 : 0;
    const result = await updateState(sid, name, val);
    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Error updating state:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const sid = Number(id);
    if (isNaN(sid))
      return NextResponse.json({ error: "Invalid id" }, { status: 400 });
    const result = await deleteState(sid);
    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Error deleting state:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
