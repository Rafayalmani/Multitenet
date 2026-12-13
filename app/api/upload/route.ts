import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { randomBytes } from "crypto";
import { uploadToR2 } from "@/lib/r2";

export const runtime = "nodejs";

const CONTENT_TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

function detectSafeImageFormat(buf: Buffer): "jpg" | "png" | "webp" | null {
  if (buf.length < 12) return null;

  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return "jpg";
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return "png";
  }

  // WebP: RIFF....WEBP
  if (
    buf.subarray(0, 4).toString("ascii") === "RIFF" &&
    buf.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "webp";
  }

  return null;
}

function r2IsConfigured(): boolean {
  return Boolean(
    process.env.R2_ACCOUNT_ID &&
      process.env.R2_ACCESS_KEY_ID &&
      process.env.R2_SECRET_ACCESS_KEY &&
      process.env.R2_BUCKET &&
      process.env.R2_PUBLIC_URL
  );
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session || !session.userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const ip = getClientIp(req);
    const limit = checkRateLimit(`upload:${session.userId}:${ip}`, 40, 15 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: `Upload limit reached. Try again in ${limit.retryAfterSec}s.` },
        { status: 429 }
      );
    }

    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    if (file.size === 0 || file.size > 5 * 1024 * 1024) {
      return NextResponse.json({ error: "Image size must be under 5MB" }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Strictly verify actual binary magic bytes (blocks SVG XSS / spoofed MIME types)
    const detectedExt = detectSafeImageFormat(buffer);
    if (!detectedExt) {
      return NextResponse.json(
        { error: "Only valid JPG, PNG, or WebP images are supported." },
        { status: 400 }
      );
    }

    const ownerPrefix = (session.tenantId || session.userId).replace(/[^a-zA-Z0-9_-]/g, "");
    const randomSuffix = randomBytes(8).toString("hex");
    const filename = `${ownerPrefix}-${Date.now()}-${randomSuffix}.${detectedExt}`;

    // Production: store in Cloudflare R2
    if (r2IsConfigured()) {
      const url = await uploadToR2(`uploads/${filename}`, buffer, CONTENT_TYPES[detectedExt]);
      return NextResponse.json({ url, success: true });
    }

    // Local fallback: store on disk
    const uploadDir = path.join(process.cwd(), "public", "uploads");
    await mkdir(uploadDir, { recursive: true });
    await writeFile(path.join(uploadDir, filename), buffer);

    return NextResponse.json({ url: `/uploads/${filename}`, success: true });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json({ error: "Image upload failed" }, { status: 500 });
  }
}
