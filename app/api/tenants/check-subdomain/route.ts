import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { validateSubdomain } from "@/lib/subdomain";

export async function GET(req: NextRequest) {
  const subdomain = req.nextUrl.searchParams.get("subdomain")?.toLowerCase().trim();

  if (!subdomain) {
    return NextResponse.json({ available: false, error: "Subdomain is required" }, { status: 400 });
  }

  const validation = validateSubdomain(subdomain);
  if (!validation.valid) {
    return NextResponse.json({ available: false, error: validation.error });
  }

  const existing = await prisma.tenant.findUnique({
    where: { subdomain },
    select: { id: true },
  });

  if (existing) {
    return NextResponse.json({ available: false, error: "Subdomain is already taken" });
  }

  return NextResponse.json({ available: true });
}
