import { NextRequest, NextResponse } from "next/server";
import {
  getScholarshipById,
  updateScholarship,
  deleteScholarship,
} from "@/lib/scholarships";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const scholarshipId = Number(id);

    if (isNaN(scholarshipId)) {
      return NextResponse.json(
        { error: "Invalid scholarship ID" },
        { status: 400 }
      );
    }

    const scholarship = await getScholarshipById(scholarshipId);
    if (!scholarship) {
      return NextResponse.json(
        { error: "Scholarship not found" },
        { status: 404 }
      );
    }
    return NextResponse.json(scholarship);
  } catch (error: any) {
    console.error("Error fetching scholarship:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const scholarshipId = Number(id);
    const body = await request.json();

    if (isNaN(scholarshipId)) {
      return NextResponse.json(
        { error: "Invalid scholarship ID" },
        { status: 400 }
      );
    }

    if (!body.name || !body.name.trim()) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 });
    }

    const result = await updateScholarship(scholarshipId, {
      name: body.name,
      awarded_amount:
        body.awarded_amount != null ? Number(body.awarded_amount) : null,
      available_from: body.available_from || null,
      closing_date: body.closing_date || null,
      eligibility_requirements: body.eligibility_requirements || null,
      selection_criteria: body.selection_criteria || null,
      official_link: body.official_link || null,
      subject_area_ids: body.subject_area_ids || null,
      state_ids: body.state_ids || null,
      easy_apply_ids: body.easy_apply_ids || null,
      underrepresented_identities_ids:
        body.underrepresented_identities_ids || null,
      is_active: body.is_active != null ? body.is_active : 1,
    });
    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Error updating scholarship:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const scholarshipId = Number(id);

    if (isNaN(scholarshipId)) {
      return NextResponse.json(
        { error: "Invalid scholarship ID" },
        { status: 400 }
      );
    }

    const result = await deleteScholarship(scholarshipId);
    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Error deleting scholarship:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
