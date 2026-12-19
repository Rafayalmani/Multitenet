import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { normalizePhone } from "@/lib/phone";
import {
  sanitizeText,
  sanitizeImageUrl,
  sanitizeExternalUrl,
  isValidHexColor,
  isValidEmail,
} from "@/lib/validation";

const VALID_TEMPLATES = new Set([
  "nail_studio",
  "stitch_atelier",
  "clothing_cream",
  "restaurant",
  "home_cooking",
  "boutique",
  "generic",
  "restaurant-dine",
]);

const BUSINESS_TYPE_BY_TEMPLATE: Record<string, string> = {
  nail_studio: "nails",
  stitch_atelier: "stitch",
  clothing_cream: "clothing",
  boutique: "clothing",
  generic: "clothing",
  restaurant: "restaurant",
  "restaurant-dine": "restaurant",
  home_cooking: "home_cooking",
};

export async function GET() {
  const session = await getSession();
  if (!session || !session.tenantId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const tenant = await prisma.tenant.findUnique({
    where: { id: session.tenantId },
  });

  if (!tenant) {
    return NextResponse.json({ error: "Store not found" }, { status: 404 });
  }

  return NextResponse.json({ tenant });
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session || !session.tenantId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const updateData: Record<string, string | null> = {};

    if (body.storeName !== undefined) {
      const name = sanitizeText(body.storeName, 60);
      if (!name || name.length < 2) {
        return NextResponse.json({ error: "Store name must be 2-60 characters" }, { status: 400 });
      }
      updateData.storeName = name;
    }

    if (body.themeColor !== undefined) {
      const color = String(body.themeColor).trim();
      if (!isValidHexColor(color)) {
        return NextResponse.json({ error: "Invalid hex color format" }, { status: 400 });
      }
      updateData.themeColor = color;
    }

    if (body.logoUrl !== undefined) {
      const check = sanitizeImageUrl(body.logoUrl);
      if (!check.valid) {
        return NextResponse.json({ error: "Invalid logo image URL" }, { status: 400 });
      }
      updateData.logoUrl = check.url;
    }

    if (body.bannerUrl !== undefined) {
      const check = sanitizeImageUrl(body.bannerUrl);
      if (!check.valid) {
        return NextResponse.json({ error: "Invalid hero banner image URL" }, { status: 400 });
      }
      updateData.bannerUrl = check.url;
    }

    if (body.whatsapp !== undefined) {
      const raw = String(body.whatsapp || "").trim();
      updateData.whatsapp = raw ? normalizePhone(raw) : null;
    }

    if (body.email !== undefined) {
      const raw = String(body.email || "").trim().toLowerCase();
      if (raw && !isValidEmail(raw)) {
        return NextResponse.json({ error: "Invalid business email format" }, { status: 400 });
      }
      updateData.email = raw || null;
    }

    if (body.phone !== undefined) {
      updateData.phone = sanitizeText(body.phone, 30);
    }

    if (body.templateId !== undefined) {
      const tpl = String(body.templateId).trim();
      if (!VALID_TEMPLATES.has(tpl)) {
        return NextResponse.json({ error: "Unsupported template selection" }, { status: 400 });
      }
      updateData.templateId = tpl;
      updateData.businessType = BUSINESS_TYPE_BY_TEMPLATE[tpl] || "retail";
    }

    if (body.theme !== undefined) {
      const themeVal = String(body.theme).trim().toLowerCase();
      updateData.theme = ["default", "warm"].includes(themeVal) ? themeVal : "default";
    }

    if (body.tagline !== undefined) {
      updateData.tagline = sanitizeText(body.tagline, 140);
    }

    if (body.heroBadge !== undefined) {
      updateData.heroBadge = sanitizeText(body.heroBadge, 40);
    }

    if (body.heroCtaText !== undefined) {
      updateData.heroCtaText = sanitizeText(body.heroCtaText, 40);
    }

    if (body.heroImageStyle !== undefined) {
      const styleVal = String(body.heroImageStyle).trim().toLowerCase();
      updateData.heroImageStyle = ["front", "background"].includes(styleVal) ? styleVal : "front";
    }

    if (body.description !== undefined) {
      updateData.description = sanitizeText(body.description, 500);
    }

    if (body.announcement !== undefined) {
      updateData.announcement = sanitizeText(body.announcement, 160);
    }

    if (body.city !== undefined) {
      updateData.city = sanitizeText(body.city, 60);
    }

    if (body.address !== undefined) {
      updateData.address = sanitizeText(body.address, 200);
    }

    if (body.openingHours !== undefined) {
      updateData.openingHours = sanitizeText(body.openingHours, 100);
    }

    if (body.socialInstagram !== undefined) {
      const check = sanitizeExternalUrl(body.socialInstagram);
      if (!check.valid) {
        return NextResponse.json({ error: "Invalid Instagram URL" }, { status: 400 });
      }
      updateData.socialInstagram = check.url;
    }

    if (body.socialFacebook !== undefined) {
      const check = sanitizeExternalUrl(body.socialFacebook);
      if (!check.valid) {
        return NextResponse.json({ error: "Invalid Facebook URL" }, { status: 400 });
      }
      updateData.socialFacebook = check.url;
    }

    const updated = await prisma.tenant.update({
      where: { id: session.tenantId },
      data: updateData,
    });

    return NextResponse.json({ success: true, tenant: updated });
  } catch {
    return NextResponse.json({ error: "Failed to update settings" }, { status: 500 });
  }
}
