import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";

const REGION = process.env.S3_REGION || process.env.NEXT_PUBLIC_S3_REGION;
const BUCKET = process.env.S3_BUCKET_NAME || process.env.NEXT_PUBLIC_S3_BUCKET;

const s3Client = new S3Client({ region: REGION });

export async function uploadToS3(key: string, body: Uint8Array | Buffer, contentType?: string) {
  if (!BUCKET) throw new Error("S3 bucket name is not configured");
  const params = {
    Bucket: BUCKET,
    Key: key,
    Body: body,
    ContentType: contentType || "application/octet-stream",
    ACL: "public-read",
  } as any;

  await s3Client.send(new PutObjectCommand(params));

  // Return the object key (we store only the key in DB)
  return key;
}

export function generateCollegeLogoKey(filename: string) {
  const ts = Date.now();
  const safeName = filename.replace(/[^a-zA-Z0-9._-]/g, "_");
  return `college-profile/${ts}_${safeName}`;
}

export function getPublicUrlForKey(key?: string | null) {
  if (!key) return null;
  const region = REGION;
  const bucket = BUCKET;
  if (!region || !bucket) return null;
  return `https://${bucket}.s3.${region}.amazonaws.com/${encodeURIComponent(key)}`;
}

export function getKeyFromUrl(url?: string | null) {
  if (!url) return null;
  try {
    const idx = url.indexOf("amazonaws.com/");
    if (idx >= 0) {
      const key = url.substring(idx + "amazonaws.com/".length);
      return decodeURIComponent(key);
    }
    // If it doesn't look like an S3 URL, assume it's already a key
    return url;
  } catch (e) {
    return url;
  }
}
