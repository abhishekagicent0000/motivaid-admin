import { NextRequest, NextResponse } from "next/server";
import {
  getFundingPlanById,
  updateFundingPlan,
  deleteFundingPlan,
} from "@/lib/masters";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const pid = Number(id);
    if (isNaN(pid))
      return NextResponse.json({ error: "Invalid id" }, { status: 400 });
    const item = await getFundingPlanById(pid);
    if (!item)
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json(item);
  } catch (error: any) {
    console.error("Error fetching plan:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const pid = Number(id);
    if (isNaN(pid))
      return NextResponse.json({ error: "Invalid id" }, { status: 400 });
    const body = await request.json();
    const { plan_name, description } = body;
    if (!plan_name || !plan_name.trim())
      return NextResponse.json(
        { error: "Plan name is required" },
        { status: 400 }
      );
    const result = await updateFundingPlan(pid, plan_name, description);
    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Error updating plan:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const pid = Number(id);
    if (isNaN(pid))
      return NextResponse.json({ error: "Invalid id" }, { status: 400 });
    const result = await deleteFundingPlan(pid);
    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Error deleting plan:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
