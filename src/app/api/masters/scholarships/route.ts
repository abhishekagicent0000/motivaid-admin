import { NextRequest, NextResponse } from "next/server";
import { getScholarships, createScholarship } from "@/lib/scholarships";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = searchParams.get("limit") || "100";
    const scholarships = await getScholarships(Number(limit));
    return NextResponse.json(scholarships);
  } catch (error: any) {
    console.error("Error fetching scholarships:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      name,
      awarded_amount,
      available_from,
      closing_date,
      eligibility_requirements,
      selection_criteria,
      official_link,
      subject_area_ids,
      state_ids,
      easy_apply_ids,
      underrepresented_identities_ids,
      created_by,
      is_active,
    } = body;

    if (!name || !name.trim()) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 });
    }

    const result = await createScholarship(
      name,
      awarded_amount != null ? Number(awarded_amount) : null,
      available_from || null,
      closing_date || null,
      eligibility_requirements || null,
      selection_criteria || null,
      official_link || null,
      subject_area_ids || null,
      state_ids || null,
      easy_apply_ids || null,
      underrepresented_identities_ids || null,
      created_by || null,
      is_active != null ? is_active : 1
    );

    return NextResponse.json(result, { status: 201 });
  } catch (error: any) {
    console.error("Error creating scholarship:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
