import { NextRequest, NextResponse } from "next/server";
import { getFundingPlans, createFundingPlan } from "@/lib/masters";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = searchParams.get("limit") || "100";
    const rows = await getFundingPlans(Number(limit));
    return NextResponse.json(rows);
  } catch (error: any) {
    console.error("Error fetching plans:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { plan_name, description } = body;
    if (!plan_name || !plan_name.trim()) {
      return NextResponse.json(
        { error: "Plan name is required" },
        { status: 400 }
      );
    }
    const result = await createFundingPlan(plan_name, description);
    return NextResponse.json(result, { status: 201 });
  } catch (error: any) {
    console.error("Error creating plan:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
