import { NextRequest, NextResponse } from "next/server";
import { decodeSession } from "@/lib/auth/session";
import { env } from "@/lib/env";

export function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const session = decodeSession(request.cookies.get(env.tokenCookie)?.value);
  const isAdmin = session?.role?.toUpperCase() === "ROLE_ADMIN" || session?.role?.toUpperCase() === "ADMIN";
  const isAdminRoute = path === "/admin" || path.startsWith("/admin/");

  if (isAdminRoute) {
    if (!session) return NextResponse.redirect(new URL("/login?next=%2Fadmin", request.url));
    if (session.role?.toUpperCase() !== "ROLE_ADMIN") return NextResponse.redirect(new URL("/403", request.url));
    return NextResponse.next();
  }

  const protectedCustomerRoute = path === "/book" || path.startsWith("/book/")
    || path === "/cart" || path.startsWith("/cart/")
    || path === "/orders" || path.startsWith("/orders/")
    || path === "/account" || path.startsWith("/account/")
    || /^\/(parts|decorations)\/[^/]+$/.test(path);
  if (protectedCustomerRoute && !session) {
    const login = new URL("/login", request.url);
    login.searchParams.set("next", `${path}${request.nextUrl.search}`);
    return NextResponse.redirect(login);
  }
  if (protectedCustomerRoute && isAdmin) return NextResponse.redirect(new URL("/admin", request.url));
  return NextResponse.next();
}

export const config = {
  matcher: ["/book/:path*", "/cart/:path*", "/orders/:path*", "/account/:path*", "/admin/:path*", "/parts/:path*", "/decorations/:path*"],
};
