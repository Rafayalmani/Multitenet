import { NextRequest, NextResponse } from "next/server";

const RESERVED_HOSTS = new Set([
  "www",
  "app",
  "api",
  "admin",
  "dashboard",
  "login",
  "register",
  "onboarding",
  "s",
  "signup",
  "",
]);

function applySecurityHeaders(res: NextResponse): NextResponse {
  res.headers.set("X-Frame-Options", "SAMEORIGIN");
  res.headers.set("X-Content-Type-Options", "nosniff");
  res.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  res.headers.set("Permissions-Policy", "camera=(self), microphone=(), geolocation=()");
  return res;
}

export function middleware(req: NextRequest) {
  const url = req.nextUrl;
  const hostname = req.headers.get("host") ?? "";

  const host = hostname.split(":")[0].toLowerCase();
  const root = (process.env.NEXT_PUBLIC_ROOT_DOMAIN || "zelyo.site").toLowerCase();

  let subdomain = "";
  if (host.endsWith(`.${root}`)) {
    subdomain = host.slice(0, -(root.length + 1));
  } else if (host.endsWith(".localhost")) {
    subdomain = host.slice(0, -".localhost".length);
  }

  if (
    url.pathname.startsWith("/api") ||
    url.pathname.startsWith("/_next") ||
    url.pathname.startsWith("/uploads") ||
    url.pathname.includes(".")
  ) {
    return applySecurityHeaders(NextResponse.next());
  }

  if (RESERVED_HOSTS.has(subdomain) || !subdomain) {
    return applySecurityHeaders(NextResponse.next());
  }

  const requestHeaders = new Headers(req.headers);
  requestHeaders.set("x-tenant-subdomain", subdomain);

  const rewritePath = `/s/${subdomain}${url.pathname === "/" ? "" : url.pathname}`;
  const res = NextResponse.rewrite(new URL(rewritePath, req.url), {
    request: {
      headers: requestHeaders,
    },
  });
  return applySecurityHeaders(res);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
