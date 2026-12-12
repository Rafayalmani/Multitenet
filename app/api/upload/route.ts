import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { randomBytes } from "crypto";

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

    const uploadDir = path.join(process.cwd(), "public", "uploads");
    await mkdir(uploadDir, { recursive: true });

    const ownerPrefix = (session.tenantId || session.userId).replace(/[^a-zA-Z0-9_-]/g, "");
    const randomSuffix = randomBytes(8).toString("hex");
    const filename = `${ownerPrefix}-${Date.now()}-${randomSuffix}.${detectedExt}`;
    const filePath = path.join(uploadDir, filename);

    await writeFile(filePath, buffer);

    return NextResponse.json({ url: `/uploads/${filename}`, success: true });
  } catch {
    return NextResponse.json({ error: "Image upload failed" }, { status: 500 });
  }
}
