import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { sanitizeText, sanitizeImageUrl } from "@/lib/validation";

export async function GET() {
  const session = await getSession();
  if (!session || !session.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const products = await prisma.product.findMany({
    where: { tenantId: session.tenantId },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ products });
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session || !session.tenantId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const name = sanitizeText(body.name, 100);
    const description = sanitizeText(body.description, 400);
    const category = sanitizeText(body.category, 50);
    const badge = sanitizeText(body.badge, 30);
    const isActive = body.isActive !== undefined ? Boolean(body.isActive) : true;
    const isFeatured = body.isFeatured !== undefined ? Boolean(body.isFeatured) : false;

    if (!name) {
      return NextResponse.json({ error: "Product name is required" }, { status: 400 });
    }

    const imgCheck = sanitizeImageUrl(body.imageUrl);
    if (!imgCheck.valid) {
      return NextResponse.json({ error: "Invalid product image URL" }, { status: 400 });
    }

    const price = Math.round(Number(body.price));
    if (isNaN(price) || price < 0 || price > 10_000_000) {
      return NextResponse.json({ error: "Price must be between 0 and 10,000,000 PKR" }, { status: 400 });
    }

    const stock = Math.round(Number(body.stock ?? 0));
    if (isNaN(stock) || stock < 0 || stock > 1_000_000) {
      return NextResponse.json({ error: "Stock must be between 0 and 1,000,000" }, { status: 400 });
    }

    const product = await prisma.product.create({
      data: {
        tenantId: session.tenantId,
        name,
        description,
        price,
        stock,
        imageUrl: imgCheck.url,
        category,
        badge,
        isActive,
        isFeatured,
      },
    });

    return NextResponse.json({ success: true, product });
  } catch {
    return NextResponse.json({ error: "Failed to create product" }, { status: 500 });
  }
}
