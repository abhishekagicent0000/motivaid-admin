import { NextRequest, NextResponse } from "next/server";
import {
  getEasyApplyById,
  updateEasyApply,
  deleteEasyApply,
} from "@/lib/masters";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const iid = Number(id);
    if (isNaN(iid))
      return NextResponse.json({ error: "Invalid id" }, { status: 400 });
    const item = await getEasyApplyById(iid);
    if (!item)
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json(item);
  } catch (error: any) {
    console.error("Error fetching easy apply:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const iid = Number(id);
    if (isNaN(iid))
      return NextResponse.json({ error: "Invalid id" }, { status: 400 });
    const body = await request.json();
    const { name, is_active } = body;
    if (!name || !name.trim())
      return NextResponse.json({ error: "Name is required" }, { status: 400 });
    const val = is_active === undefined ? 1 : is_active ? 1 : 0;
    const result = await updateEasyApply(iid, name, val);
    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Error updating easy apply:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const iid = Number(id);
    if (isNaN(iid))
      return NextResponse.json({ error: "Invalid id" }, { status: 400 });
    const result = await deleteEasyApply(iid);
    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Error deleting easy apply:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
