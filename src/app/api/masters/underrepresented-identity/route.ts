import { NextRequest, NextResponse } from "next/server";
import {
  getUnderrepresentedIdentities,
  createUnderrepresentedIdentity,
} from "@/lib/masters";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = searchParams.get("limit") || "100";
    const rows = await getUnderrepresentedIdentities(Number(limit));
    return NextResponse.json(rows);
  } catch (error: any) {
    console.error("Error fetching identities:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, is_active } = body;
    if (!name || !name.trim()) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 });
    }
    const val = is_active === undefined ? 1 : is_active ? 1 : 0;
    const result = await createUnderrepresentedIdentity(name, val);
    return NextResponse.json(result, { status: 201 });
  } catch (error: any) {
    console.error("Error creating identity:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
