import { NextRequest, NextResponse } from "next/server";
import { getSchoolById, updateSchool, deleteSchool } from "@/lib/masters";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const sid = Number(id);
    if (isNaN(sid))
      return NextResponse.json({ error: "Invalid id" }, { status: 400 });
    const item = await getSchoolById(sid);
    if (!item)
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json(item);
  } catch (error: any) {
    console.error("Error fetching school:", error);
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
    const { school_name, address, city, state } = body;
    if (!school_name || !school_name.trim())
      return NextResponse.json(
        { error: "School name is required" },
        { status: 400 }
      );
    const result = await updateSchool(
      sid,
      school_name,
      address || "",
      city || "",
      state || ""
    );
    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Error updating school:", error);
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
    const result = await deleteSchool(sid);
    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Error deleting school:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
