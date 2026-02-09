import { NextRequest, NextResponse } from "next/server";
import { getCollegeById, updateCollege, deleteCollege } from "@/lib/masters";
import { uploadToS3, generateCollegeLogoKey } from "@/lib/s3";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const collegeId = Number(id);

    if (isNaN(collegeId)) {
      return NextResponse.json(
        { error: "Invalid college ID" },
        { status: 400 }
      );
    }

    const college = await getCollegeById(collegeId);

    if (!college) {
      return NextResponse.json({ error: "College not found" }, { status: 404 });
    }

    return NextResponse.json(college);
  } catch (error: any) {
    console.error("Error fetching college:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const collegeId = Number(id);
    let name: string | undefined;
    let location: string | undefined;
    let logo: string | undefined | null;
    let info_json: any;

    const contentType = request.headers.get("content-type") || "";
    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      name = String(formData.get("name") || "");
      location = String(formData.get("location") || "");
      const infoVal = formData.get("info_json");
      info_json = infoVal ? JSON.parse(String(infoVal)) : undefined;

      const file = formData.get("logoFile") as File | null;
      if (file && typeof file.arrayBuffer === "function") {
        const buffer = Buffer.from(await file.arrayBuffer());
        const key = generateCollegeLogoKey((file as any).name || "logo.png");
        const uploadedKey = await uploadToS3(key, buffer, file.type || "image/png");
        // store only the key in DB
        logo = uploadedKey;
      }
    } else {
      const body = await request.json();
      name = body.name;
      location = body.location;
      logo = body.logo;
      info_json = body.info_json;
      if (typeof logo === "string" && logo) {
        try {
          const { getKeyFromUrl } = await import("@/lib/s3");
          logo = getKeyFromUrl(logo);
        } catch (e) {
          // ignore
        }
      }
    }

    if (isNaN(collegeId)) {
      return NextResponse.json(
        { error: "Invalid college ID" },
        { status: 400 }
      );
    }

    if (!name || !name.trim()) {
      return NextResponse.json(
        { error: "College name is required" },
        { status: 400 }
      );
    }

    if (!location || !location.trim()) {
      return NextResponse.json(
        { error: "Location is required" },
        { status: 400 }
      );
    }

    const result = await updateCollege(
      collegeId,
      name,
      location,
      logo || undefined,
      info_json
    );
    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Error updating college:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const collegeId = Number(id);

    if (isNaN(collegeId)) {
      return NextResponse.json(
        { error: "Invalid college ID" },
        { status: 400 }
      );
    }

    const result = await deleteCollege(collegeId);
    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Error deleting college:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
