import { NextRequest, NextResponse } from "next/server";
import {
  getCounselorServiceById,
  updateCounselorService,
  deleteCounselorService,
} from "@/lib/masters";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const sid = Number(id);
    if (isNaN(sid))
      return NextResponse.json({ error: "Invalid id" }, { status: 400 });
    const svc = await getCounselorServiceById(sid);
    if (!svc) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json(svc);
  } catch (error: any) {
    console.error("Error fetching service:", error);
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
    const body = await request.json();
    const { service_name } = body;
    if (isNaN(sid))
      return NextResponse.json({ error: "Invalid id" }, { status: 400 });
    if (!service_name || !service_name.trim())
      return NextResponse.json(
        { error: "Service name is required" },
        { status: 400 }
      );
    const result = await updateCounselorService(sid, service_name);
    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Error updating service:", error);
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
    const result = await deleteCounselorService(sid);
    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Error deleting service:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
