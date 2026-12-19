import { SignJWT, jwtVerify } from "jose";
import { cookies, headers } from "next/headers";
import { cache } from "react";
import { prisma } from "./prisma";

export const SESSION_COOKIE_NAME = "zeylo_session";
const SESSION_TTL_SECONDS = 30 * 24 * 60 * 60; // 30 days persistent login

function getSecretKey(): Uint8Array {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("SESSION_SECRET must be set to at least 32 characters in production.");
    }
    return new TextEncoder().encode("zeylo_local_dev_only_secret_key_change_in_production_32");
  }
  return new TextEncoder().encode(secret);
}

export function shouldUseSecureCookie(): boolean {
  try {
    const hdrs = headers();
    const proto = hdrs.get("x-forwarded-proto");
    if (proto) return proto === "https";
    const host = (hdrs.get("host") || "").toLowerCase();
    if (host.startsWith("localhost") || host.startsWith("127.0.0.1") || host.includes(".localhost")) {
      return false;
    }
  } catch {
    // Fallback outside request context
  }
  return process.env.NODE_ENV === "production" && Boolean(process.env.NEXT_PUBLIC_APP_URL?.startsWith("https://"));
}

export type SessionPayload = {
  userId: string;
  email?: string;
  phone?: string;
  name?: string;
  avatarUrl?: string;
  tenantId?: string;
  subdomain?: string;
};

export async function createSession(payload: SessionPayload): Promise<string> {
  const secret = getSecretKey();
  const token = await new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(secret);

  cookies().set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: shouldUseSecureCookie(),
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });

  return token;
}

export const getSession = cache(async (): Promise<SessionPayload | null> => {
  const cookie = cookies().get(SESSION_COOKIE_NAME)?.value;
  if (!cookie) return null;

  try {
    const secret = getSecretKey();
    const { payload } = await jwtVerify(cookie, secret);
    if (!payload || typeof payload.userId !== "string" || payload.userId === "pending") {
      return null;
    }
    return payload as unknown as SessionPayload;
  } catch {
    return null;
  }
});

/**
 * Fetches verified User + Tenant from database using cached JWT session.
 */
export const getAuthenticatedUser = cache(async () => {
  const session = await getSession();
  if (!session?.userId) return null;

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    include: { tenant: true },
  });

  if (!user) return null;
  return user;
});

export async function clearSession() {
  cookies().set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    secure: shouldUseSecureCookie(),
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}
