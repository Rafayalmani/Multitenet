import { NextRequest, NextResponse } from "next/server";
import { timingSafeEqual } from "crypto";
import { prisma } from "@/lib/prisma";
import { createSession } from "@/lib/session";

function getAppOrigin(req: NextRequest): string {
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
  const proto = req.headers.get("x-forwarded-proto") || (host?.includes("localhost") ? "http" : "https");
  if (host) {
    return `${proto}://${host}`;
  }
  return process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
}

function safeEqualString(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

export async function GET(req: NextRequest) {
  const origin = getAppOrigin(req);
  const code = req.nextUrl.searchParams.get("code");
  const state = req.nextUrl.searchParams.get("state");
  const oauthError = req.nextUrl.searchParams.get("error");
  const storedState = req.cookies.get("zeylo_oauth_state")?.value;
  const preferredTemplate = req.cookies.get("zeylo_preferred_template")?.value;

  const clearStateCookies = (res: NextResponse) => {
    res.cookies.set("zeylo_oauth_state", "", { maxAge: 0, path: "/" });
    res.cookies.set("zeylo_preferred_template", "", { maxAge: 0, path: "/" });
    return res;
  };

  if (oauthError) {
    return clearStateCookies(NextResponse.redirect(`${origin}/login?error=GoogleCancelled`));
  }

  if (!code || !state || !storedState || !safeEqualString(state, storedState)) {
    return clearStateCookies(NextResponse.redirect(`${origin}/login?error=InvalidOAuthState`));
  }

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    return clearStateCookies(NextResponse.redirect(`${origin}/login?error=GoogleNotConfigured`));
  }

  try {
    const redirectUri = `${origin}/api/auth/google/callback`;
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
    });

    const tokenData = await tokenRes.json();
    if (!tokenRes.ok || !tokenData.access_token) {
      return clearStateCookies(NextResponse.redirect(`${origin}/login?error=GoogleTokenFailed`));
    }

    const profileRes = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });

    const profile = await profileRes.json();
    const email = typeof profile.email === "string" ? profile.email.trim().toLowerCase() : "";
    if (!email || profile.verified_email === false) {
      return clearStateCookies(NextResponse.redirect(`${origin}/login?error=GoogleEmailNotVerified`));
    }

    let user = await prisma.user.findUnique({
      where: { email },
      include: { tenant: true },
    });

    if (!user) {
      user = await prisma.user.create({
        data: {
          email,
          name: typeof profile.name === "string" ? profile.name.trim().slice(0, 80) : email.split("@")[0],
          avatarUrl: typeof profile.picture === "string" ? profile.picture : null,
          provider: "google",
        },
        include: { tenant: true },
      });
    } else if (!user.avatarUrl && typeof profile.picture === "string") {
      user = await prisma.user.update({
        where: { id: user.id },
        data: { avatarUrl: profile.picture },
        include: { tenant: true },
      });
    }

    await createSession({
      userId: user.id,
      email: user.email || undefined,
      name: user.name || undefined,
      avatarUrl: user.avatarUrl || undefined,
      phone: user.phone || undefined,
      tenantId: user.tenantId || undefined,
      subdomain: user.tenant?.subdomain || undefined,
    });

    let target = user.tenantId ? "/dashboard" : "/onboarding";
    if (!user.tenantId && preferredTemplate) {
      target = `/onboarding?template=${encodeURIComponent(preferredTemplate)}`;
    }

    return clearStateCookies(NextResponse.redirect(`${origin}${target}`));
  } catch {
    return clearStateCookies(NextResponse.redirect(`${origin}/login?error=GoogleCallbackError`));
  }
}
