import { NextRequest, NextResponse } from "next/server";
import { getSession, createSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { validateSubdomain } from "@/lib/subdomain";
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
]);

const BUSINESS_TYPE_BY_TEMPLATE: Record<string, string> = {
  nail_studio: "nails",
  stitch_atelier: "stitch",
  clothing_cream: "clothing",
  restaurant: "restaurant",
  home_cooking: "home_cooking",
};

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session || !session.userId) {
      return NextResponse.json({ error: "Unauthorized. Please log in first." }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.userId },
      include: { tenant: true },
    });

    if (!user) {
      return NextResponse.json({ error: "User account not found." }, { status: 401 });
    }

    if (user.tenantId && user.tenant) {
      return NextResponse.json(
        { error: "You already have a website created.", redirectTo: "/dashboard" },
        { status: 400 }
      );
    }

    const body = await req.json();
    const storeName = sanitizeText(body.storeName, 60);
    const subdomain = typeof body.subdomain === "string" ? body.subdomain.trim().toLowerCase() : "";
    const rawTemplateId = typeof body.templateId === "string" ? body.templateId.trim() : "clothing_cream";
    const templateId = VALID_TEMPLATES.has(rawTemplateId) ? rawTemplateId : "clothing_cream";
    const businessType = BUSINESS_TYPE_BY_TEMPLATE[templateId] || "clothing";

    if (!storeName || storeName.length < 2) {
      return NextResponse.json(
        { error: "Business name must be between 2 and 60 characters." },
        { status: 400 }
      );
    }

    const validation = validateSubdomain(subdomain);
    if (!validation.valid) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const logoCheck = sanitizeImageUrl(body.logoUrl);
    if (!logoCheck.valid) {
      return NextResponse.json({ error: "Invalid logo image URL." }, { status: 400 });
    }

    const bannerCheck = sanitizeImageUrl(body.bannerUrl);
    if (!bannerCheck.valid) {
      return NextResponse.json({ error: "Invalid hero image URL." }, { status: 400 });
    }

    const igCheck = sanitizeExternalUrl(body.socialInstagram);
    const fbCheck = sanitizeExternalUrl(body.socialFacebook);

    const rawThemeColor = typeof body.themeColor === "string" ? body.themeColor.trim() : "#18181b";
    const themeColor = isValidHexColor(rawThemeColor) ? rawThemeColor : "#18181b";
    const rawHeroStyle = typeof body.heroImageStyle === "string" ? body.heroImageStyle.trim().toLowerCase() : "front";
    const heroImageStyle = ["front", "background"].includes(rawHeroStyle) ? rawHeroStyle : "front";

    const rawWhatsapp = typeof body.whatsapp === "string" ? body.whatsapp.trim() : user.phone || "";
    const whatsapp = rawWhatsapp ? normalizePhone(rawWhatsapp) : null;

    const rawEmail = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const publicEmail = rawEmail && isValidEmail(rawEmail) ? rawEmail : null;

    const tagline = sanitizeText(body.tagline, 140);
    const heroBadge = sanitizeText(body.heroBadge, 40);
    const heroCtaText = sanitizeText(body.heroCtaText, 40);
    const description = sanitizeText(body.description, 500);
    const announcement = sanitizeText(body.announcement, 160);
    const city = sanitizeText(body.city, 60) || "Karachi";
    const address = sanitizeText(body.address, 200);
    const openingHours = sanitizeText(body.openingHours, 100);
    const phone = sanitizeText(body.phone, 30);

    // Optional original products added by the user during onboarding (NO demo products!)
    const rawInitialProducts = Array.isArray(body.initialProducts) ? body.initialProducts.slice(0, 20) : [];
    const validatedProducts: Array<{
      name: string;
      description: string | null;
      price: number;
      stock: number;
      category: string | null;
      badge: string | null;
      imageUrl: string | null;
    }> = [];

    for (const item of rawInitialProducts) {
      if (!item || typeof item !== "object") continue;
      const pName = sanitizeText(item.name, 100);
      const pPrice = Math.round(Number(item.price));
      if (!pName || isNaN(pPrice) || pPrice < 0 || pPrice > 10_000_000) continue;

      const pStock = item.stock !== undefined ? Math.round(Number(item.stock)) : 25;
      const safeStock = isNaN(pStock) || pStock < 0 ? 0 : Math.min(pStock, 1_000_000);
      const pImgCheck = sanitizeImageUrl(item.imageUrl);

      validatedProducts.push({
        name: pName,
        description: sanitizeText(item.description, 400),
        price: pPrice,
        stock: safeStock,
        category: sanitizeText(item.category, 50),
        badge: sanitizeText(item.badge, 30),
        imageUrl: pImgCheck.valid ? pImgCheck.url : null,
      });
    }

    const existingTenant = await prisma.tenant.findUnique({
      where: { subdomain },
      select: { id: true },
    });

    if (existingTenant) {
      return NextResponse.json(
        { error: "This web address is already taken. Please choose another." },
        { status: 400 }
      );
    }

    const result = await prisma.$transaction(async (tx) => {
      const tenant = await tx.tenant.create({
        data: {
          storeName,
          subdomain,
          templateId,
          businessType,
          tagline: tagline || `Welcome to ${storeName}`,
          heroBadge,
          heroCtaText,
          heroImageStyle,
          description,
          announcement,
          logoUrl: logoCheck.url,
          bannerUrl: bannerCheck.url,
          whatsapp,
          email: publicEmail,
          phone,
          city,
          address,
          openingHours,
          socialInstagram: igCheck.valid ? igCheck.url : null,
          socialFacebook: fbCheck.valid ? fbCheck.url : null,
          themeColor,
          theme: "default",
        },
      });

      const updatedUser = await tx.user.update({
        where: { id: user.id },
        data: {
          tenantId: tenant.id,
        },
      });

      if (validatedProducts.length > 0) {
        await tx.product.createMany({
          data: validatedProducts.map((p) => ({
            tenantId: tenant.id,
            name: p.name,
            description: p.description,
            price: p.price,
            stock: p.stock,
            category: p.category,
            badge: p.badge,
            imageUrl: p.imageUrl,
            isActive: true,
            isFeatured: true,
          })),
        });
      }

      return { tenant, user: updatedUser };
    });

    await createSession({
      userId: result.user.id,
      email: result.user.email || undefined,
      name: result.user.name || undefined,
      phone: result.user.phone || undefined,
      avatarUrl: result.user.avatarUrl || undefined,
      tenantId: result.tenant.id,
      subdomain: result.tenant.subdomain,
    });

    return NextResponse.json({
      success: true,
      tenant: result.tenant,
      redirectTo: "/dashboard",
    });
  } catch (error: unknown) {
    if (error && typeof error === "object" && "code" in error && error.code === "P2002") {
      return NextResponse.json(
        { error: "This subdomain is already registered." },
        { status: 400 }
      );
    }
    return NextResponse.json({ error: "Failed to create website." }, { status: 500 });
  }
}
