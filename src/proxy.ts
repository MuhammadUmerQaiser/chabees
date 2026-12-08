import { NextResponse, type NextRequest } from "next/server";
import {
  ADMIN_COOKIE,
  getSessionSecret,
  verifySessionToken,
} from "@/lib/admin/session";

/**
 * Runs before every page request:
 *  1. Protects /admin — no valid session cookie → /admin/login.
 *  2. Maintenance mode — MAINTENANCE_MODE=on shows /maintenance to shoppers
 *     (the admin panel keeps working, and a signed-in admin can still
 *     browse the store).
 */
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const isAdmin = await verifySessionToken(
    request.cookies.get(ADMIN_COOKIE)?.value,
    getSessionSecret(),
  );

  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    const isLogin = pathname === "/admin/login";
    let response: NextResponse;
    if (isLogin && isAdmin) {
      response = NextResponse.redirect(new URL("/admin", request.url));
    } else if (!isLogin && !isAdmin) {
      const url = new URL("/admin/login", request.url);
      url.searchParams.set("next", pathname);
      response = NextResponse.redirect(url);
    } else {
      response = NextResponse.next();
    }
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
    response.headers.set("Cache-Control", "no-store");
    return response;
  }

  const maintenance = process.env.MAINTENANCE_MODE === "on";
  if (pathname === "/maintenance") {
    return maintenance || isAdmin
      ? NextResponse.next()
      : NextResponse.redirect(new URL("/", request.url));
  }
  if (maintenance && !isAdmin) {
    // /maintenance is noindex, so search engines won't store it.
    const response = NextResponse.rewrite(
      new URL(`/maintenance${search}`, request.url),
    );
    response.headers.set("Cache-Control", "no-store");
    return response;
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    // Everything except Next internals, images and metadata/static files.
    "/((?!_next/static|_next/image|images/|icon\\.svg|favicon\\.ico|robots\\.txt|sitemap\\.xml|manifest\\.webmanifest).*)",
  ],
};
