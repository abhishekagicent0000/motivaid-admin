import { NextResponse } from "next/server";

const REGION = process.env.S3_REGION;
const BUCKET = process.env.S3_BUCKET_NAME;

export async function GET(
  request: Request,
  { params }: { params: Promise<{ path: string[] }> }
) {
  try {
    const { path } = await params;
    if (!path || path.length === 0) {
      return NextResponse.json(
        { error: "No image path provided" },
        { status: 400 }
      );
    }

    const imagePath = path.join("/");
    const s3Url = `https://${BUCKET}.s3.${REGION}.amazonaws.com/${imagePath}`;

    // Redirect to S3 URL (avoids downloading and re-serving from our server)
    return NextResponse.redirect(s3Url, { status: 307 });
  } catch (err: any) {
    console.error("Image proxy error:", err?.message || err);
    return NextResponse.json({ error: "Image fetch failed" }, { status: 500 });
  }
}
