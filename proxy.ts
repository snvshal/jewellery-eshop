import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const ADMIN_COOKIE_NAME = "rl_admin_session";
const CUSTOMER_COOKIE_NAME = "rl_customer_session";

function hasUnexpiredTokenCookie(raw: string | undefined): boolean {
  if (!raw || !raw.includes(".")) return false;
  const [payloadB64, sig] = raw.split(".");
  if (!payloadB64 || !sig) return false;

  try {
    const b64 = payloadB64.replace(/-/g, "+").replace(/_/g, "/");
    const padded = b64 + "=".repeat((4 - (b64.length % 4)) % 4);
    const parsed = JSON.parse(atob(padded)) as { exp?: number };
    return typeof parsed.exp === "number" && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/admin")) {
    if (pathname === "/admin/login") {
      return NextResponse.next();
    }
    const hasAdmin = hasUnexpiredTokenCookie(
      request.cookies.get(ADMIN_COOKIE_NAME)?.value
    );
    if (!hasAdmin) {
      return NextResponse.redirect(new URL("/admin/login", request.url));
    }
    return NextResponse.next();
  }

  if (pathname === "/account" || pathname === "/checkout") {
    const hasCustomer = hasUnexpiredTokenCookie(
      request.cookies.get(CUSTOMER_COOKIE_NAME)?.value
    );
    if (!hasCustomer) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin", "/admin/:path*", "/account", "/checkout"],
};
