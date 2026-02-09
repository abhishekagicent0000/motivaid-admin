import { NextRequest, NextResponse } from "next/server";
import { getArticles, createArticle } from "@/lib/articles";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = searchParams.get("limit") || "100";
    const articles = await getArticles(Number(limit));
    return NextResponse.json(articles);
  } catch (error: any) {
    console.error("Error fetching articles:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { title, image_url, description, link, created_by } = body;

    if (!title || !title.trim()) {
      return NextResponse.json({ error: "Title is required" }, { status: 400 });
    }

    const result = await createArticle(
      title,
      image_url || null,
      description || null,
      link || null,
      created_by || null
    );
    return NextResponse.json(result, { status: 201 });
  } catch (error: any) {
    console.error("Error creating article:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
