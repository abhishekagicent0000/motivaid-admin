import { NextRequest, NextResponse } from "next/server";
import { getSettingById } from "@/lib/settings";

export async function GET(
  request: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await props.params;
    const settingId = Number(resolvedParams.id);

    if (isNaN(settingId)) {
      return NextResponse.json(
        { error: "Invalid setting ID" },
        { status: 400 }
      );
    }

    const setting = await getSettingById(settingId);

    if (!setting) {
      return NextResponse.json({ error: "Setting not found" }, { status: 404 });
    }

    return NextResponse.json(setting);
  } catch (error) {
    console.error("Error fetching setting:", error);
    return NextResponse.json(
      { error: "Failed to fetch setting" },
      { status: 500 }
    );
  }
}
