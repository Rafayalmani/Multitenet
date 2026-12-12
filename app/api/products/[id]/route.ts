import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { sanitizeText, sanitizeImageUrl } from "@/lib/validation";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getSession();
  if (!session || !session.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const product = await prisma.product.findFirst({
    where: {
      id: params.id,
      tenantId: session.tenantId,
    },
  });

  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  return NextResponse.json({ product });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getSession();
    if (!session || !session.tenantId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const existing = await prisma.product.findFirst({
      where: {
        id: params.id,
        tenantId: session.tenantId,
      },
      select: { id: true },
    });

    if (!existing) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    const body = await req.json();
    const updateData: Record<string, string | number | boolean | null> = {};

    if (body.name !== undefined) {
      const name = sanitizeText(body.name, 100);
      if (!name) {
        return NextResponse.json({ error: "Product name cannot be empty" }, { status: 400 });
      }
      updateData.name = name;
    }

    if (body.description !== undefined) {
      updateData.description = sanitizeText(body.description, 400);
    }

    if (body.price !== undefined) {
      const price = Math.round(Number(body.price));
      if (isNaN(price) || price < 0 || price > 10_000_000) {
        return NextResponse.json({ error: "Price must be between 0 and 10,000,000 PKR" }, { status: 400 });
      }
      updateData.price = price;
    }

    if (body.stock !== undefined) {
      const stock = Math.round(Number(body.stock));
      if (isNaN(stock) || stock < 0 || stock > 1_000_000) {
        return NextResponse.json({ error: "Stock must be between 0 and 1,000,000" }, { status: 400 });
      }
      updateData.stock = stock;
    }

    if (body.imageUrl !== undefined) {
      const imgCheck = sanitizeImageUrl(body.imageUrl);
      if (!imgCheck.valid) {
        return NextResponse.json({ error: "Invalid product image URL" }, { status: 400 });
      }
      updateData.imageUrl = imgCheck.url;
    }

    if (body.category !== undefined) {
      updateData.category = sanitizeText(body.category, 50);
    }

    if (body.badge !== undefined) {
      updateData.badge = sanitizeText(body.badge, 30);
    }

    if (body.isActive !== undefined) {
      updateData.isActive = Boolean(body.isActive);
    }

    if (body.isFeatured !== undefined) {
      updateData.isFeatured = Boolean(body.isFeatured);
    }

    const product = await prisma.product.update({
      where: { id: params.id },
      data: updateData,
    });

    return NextResponse.json({ success: true, product });
  } catch {
    return NextResponse.json({ error: "Failed to update product" }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getSession();
    if (!session || !session.tenantId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const existing = await prisma.product.findFirst({
      where: {
        id: params.id,
        tenantId: session.tenantId,
      },
      select: { id: true },
    });

    if (!existing) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    await prisma.product.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ success: true, message: "Product deleted" });
  } catch {
    return NextResponse.json({ error: "Failed to delete product" }, { status: 500 });
  }
}
