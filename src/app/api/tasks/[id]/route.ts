import { NextResponse } from "next/server";
import { getTaskById } from "@/lib/tasks";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const id = Number(resolvedParams.id);
    console.log("Fetching task with ID:", resolvedParams.id, "parsed as:", id);
    const task = await getTaskById(id);
    if (!task) {
      console.log("Task not found for id:", id);
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    console.log("Task found:", task);
    return NextResponse.json(task);
  } catch (error) {
    console.error("Error fetching task:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
