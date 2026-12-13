import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/auth-helpers";
import { createSession } from "@/lib/session";
import { normalizePhone } from "@/lib/phone";
import { isValidEmail, sanitizeText } from "@/lib/validation";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const limit = checkRateLimit(`register:${ip}`, 10, 15 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: `Too many signup attempts. Please wait ${limit.retryAfterSec}s.` },
        { status: 429 }
      );
    }

    const body = await req.json();
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";
    const name = sanitizeText(body.name, 80);
    const rawPhone = typeof body.phone === "string" ? body.phone.trim() : "";

    if (!name || name.length < 2) {
      return NextResponse.json({ error: "Please enter your full name" }, { status: 400 });
    }

    if (!isValidEmail(email)) {
      return NextResponse.json({ error: "Please enter a valid email address" }, { status: 400 });
    }

    if (!password || password.length < 8 || password.length > 128) {
      return NextResponse.json(
        { error: "Password must be between 8 and 128 characters" },
        { status: 400 }
      );
    }

    const normalizedPhone = rawPhone ? normalizePhone(rawPhone) : null;
    if (normalizedPhone && normalizedPhone.length < 10) {
      return NextResponse.json({ error: "Invalid mobile number format" }, { status: 400 });
    }

    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { email },
          ...(normalizedPhone ? [{ phone: normalizedPhone }] : []),
        ],
      },
      select: { id: true, email: true },
    });

    if (existingUser) {
      if (existingUser.email === email) {
        return NextResponse.json({ error: "An account with this email already exists" }, { status: 409 });
      }
      return NextResponse.json({ error: "An account with this phone already exists" }, { status: 409 });
    }

    const hashedPassword = await hashPassword(password);

    const user = await prisma.user.create({
      data: {
        email,
        name,
        password: hashedPassword,
        phone: normalizedPhone,
        provider: "credentials",
      },
    });

    await createSession({
      userId: user.id,
      email: user.email || undefined,
      name: user.name || undefined,
      phone: user.phone || undefined,
    });

    return NextResponse.json({
      success: true,
      hasTenant: false,
      redirectTo: "/onboarding",
    });
    } catch (error) {
    console.error("Register error:", error);
    return NextResponse.json(
      { error: "Registration failed. Please try again.", detail: String(error) },
      { status: 500 }
    );
  }
}
