import { NextResponse } from "next/server";
import { getTasks } from "@/lib/tasks";

export async function GET() {
  const tasks = await getTasks(100);
  return NextResponse.json(tasks);
}
