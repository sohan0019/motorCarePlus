import { NextResponse, type NextRequest } from "next/server";

export function proxy(_request: NextRequest) {
  return NextResponse.next();
}
import { NextRequest, NextResponse } from "next/server";
import { decodeSession } from "@/lib/auth/session";
import { env } from "@/lib/env";

export function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const session = decodeSession(request.cookies.get(env.tokenCookie)?.value);
  const isAdminRoute = path === "/admin" || path.startsWith("/admin/");

  if (isAdminRoute) {
    if (!session) return NextResponse.redirect(new URL("/login?next=%2Fadmin", request.url));
    if (session.role?.toUpperCase() !== "ROLE_ADMIN") return NextResponse.redirect(new URL("/403", request.url));
    return NextResponse.next();
  }

  const protectedCustomerRoute = path === "/book" || path.startsWith("/book/")
    || path === "/cart" || path.startsWith("/cart/")
    || path === "/account" || path.startsWith("/account/");
  if (protectedCustomerRoute && !session) {
    const login = new URL("/login", request.url);
    login.searchParams.set("next", `${path}${request.nextUrl.search}`);
    return NextResponse.redirect(login);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/book/:path*", "/cart/:path*", "/account/:path*", "/admin/:path*"],
};
