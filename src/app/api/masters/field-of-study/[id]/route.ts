import { NextRequest, NextResponse } from "next/server";
import {
  getFieldOfStudyById,
  updateFieldOfStudy,
  deleteFieldOfStudy,
} from "@/lib/masters";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const fid = Number(id);
    if (isNaN(fid))
      return NextResponse.json({ error: "Invalid id" }, { status: 400 });
    const item = await getFieldOfStudyById(fid);
    if (!item)
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json(item);
  } catch (error: any) {
    console.error("Error fetching field:", error);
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
    const { field_name } = body;
    if (!field_name || !field_name.trim())
      return NextResponse.json(
        { error: "Field name is required" },
        { status: 400 }
      );
    const result = await updateFieldOfStudy(fid, field_name);
    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Error updating field:", error);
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
    const result = await deleteFieldOfStudy(fid);
    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Error deleting field:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
