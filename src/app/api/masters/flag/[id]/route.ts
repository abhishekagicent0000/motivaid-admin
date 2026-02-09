import { NextRequest, NextResponse } from "next/server";
import { getFlagById, updateFlag, deleteFlag } from "@/lib/masters";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const fid = Number(id);
    if (isNaN(fid))
      return NextResponse.json({ error: "Invalid id" }, { status: 400 });
    const item = await getFlagById(fid);
    if (!item)
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json(item);
  } catch (error: any) {
    console.error("Error fetching flag:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const fid = Number(id);
    if (isNaN(fid))
      return NextResponse.json({ error: "Invalid id" }, { status: 400 });
    const body = await request.json();
    const { content, is_active } = body;
    if (!content || !content.trim())
      return NextResponse.json(
        { error: "Content is required" },
        { status: 400 }
      );
    const val = is_active === undefined ? 1 : is_active ? 1 : 0;
    const result = await updateFlag(fid, content, val);
    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Error updating flag:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const fid = Number(id);
    if (isNaN(fid))
      return NextResponse.json({ error: "Invalid id" }, { status: 400 });
    const result = await deleteFlag(fid);
    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Error deleting flag:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
