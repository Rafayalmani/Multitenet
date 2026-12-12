import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { sanitizeText } from "@/lib/validation";

const ALLOWED_ORDER_TYPES = new Set(["product", "delivery", "pickup", "service_booking"]);

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const limit = checkRateLimit(`order:${ip}`, 20, 15 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: `Too many order requests. Try again in ${limit.retryAfterSec}s.` },
        { status: 429 }
      );
    }

    const body = await req.json();
    const tenantId = typeof body.tenantId === "string" ? body.tenantId.trim() : "";
    const cleanName = sanitizeText(body.customerName, 80);
    const cleanPhone = sanitizeText(body.customerPhone, 30);
    const cleanAddress = sanitizeText(body.customerAddress, 300);
    const cleanNotes = sanitizeText(body.notes, 300);
    const rawOrderType = typeof body.orderType === "string" ? body.orderType.trim() : "product";
    const orderType = ALLOWED_ORDER_TYPES.has(rawOrderType) ? rawOrderType : "product";
    const items = body.items;

    if (!tenantId) {
      return NextResponse.json({ error: "Store identifier is required" }, { status: 400 });
    }

    if (!cleanName || cleanName.length < 2) {
      return NextResponse.json({ error: "Customer name is required" }, { status: 400 });
    }

    if (!cleanPhone || cleanPhone.replace(/[^\d]/g, "").length < 10) {
      return NextResponse.json({ error: "Valid mobile phone number is required" }, { status: 400 });
    }

    if (orderType !== "pickup" && orderType !== "service_booking" && !cleanAddress) {
      return NextResponse.json({ error: "Delivery address is required" }, { status: 400 });
    }

    if (!Array.isArray(items) || items.length === 0 || items.length > 50) {
      return NextResponse.json({ error: "Invalid cart items" }, { status: 400 });
    }

    const tenant = await prisma.tenant.findUnique({
      where: { id: tenantId },
      select: { id: true },
    });

    if (!tenant) {
      return NextResponse.json({ error: "Store not found" }, { status: 404 });
    }

    const order = await prisma.$transaction(async (tx) => {
      let orderTotal = 0;
      const verifiedItems: Array<{
        productId: string;
        name: string;
        price: number;
        qty: number;
      }> = [];

      for (const item of items) {
        if (!item || typeof item.productId !== "string") {
          throw new Error("Invalid item in cart");
        }

        const qty = Math.round(Number(item.qty));
        if (isNaN(qty) || qty < 1 || qty > 100) {
          throw new Error("Item quantity must be between 1 and 100");
        }

        const product = await tx.product.findFirst({
          where: {
            id: item.productId,
            tenantId,
            isActive: true,
          },
        });

        if (!product) {
          throw new Error(`One or more items are no longer available`);
        }

        if (product.stock < qty) {
          throw new Error(`Insufficient stock for "${product.name}". Only ${product.stock} available.`);
        }

        await tx.product.update({
          where: { id: product.id },
          data: {
            stock: { decrement: qty },
          },
        });

        orderTotal += product.price * qty;

        verifiedItems.push({
          productId: product.id,
          name: product.name,
          price: product.price,
          qty,
        });
      }

      return tx.order.create({
        data: {
          tenantId,
          customerName: cleanName,
          customerPhone: cleanPhone,
          customerAddress: cleanAddress || null,
          items: verifiedItems,
          total: orderTotal,
          status: "pending",
          orderType,
          notes: cleanNotes,
        },
      });
    });

    return NextResponse.json({
      success: true,
      orderId: order.id,
      order,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to place order";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session || !session.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const status = req.nextUrl.searchParams.get("status");

  const whereClause: {
    tenantId: string;
    status?: string;
  } = {
    tenantId: session.tenantId,
  };

  if (status && status !== "all") {
    whereClause.status = status;
  }

  const orders = await prisma.order.findMany({
    where: whereClause,
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  return NextResponse.json({ orders });
}
