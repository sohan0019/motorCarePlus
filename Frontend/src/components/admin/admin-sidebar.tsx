"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  ["Dashboard", "/admin"],
  ["Bookings", "/admin/bookings"],
  ["Services", "/admin/services"],
  ["Products", "/admin/products"],
  ["Catalogue", "/admin/catalogue"],
  ["Users", "/admin/users"],
  ["Orders", "/admin/orders"],
] as const;

export function AdminSidebar() {
  const pathname = usePathname();
  return (
    <aside className="admin-sidebar">
      <Link className="brand admin-brand" href="/admin" aria-label="MotorCare+ admin dashboard">
        <span className="admin-brand-name">MotorCare<span>+</span></span>
      </Link>
      <small className="admin-brand-caption">ADMIN PANEL</small>
      <nav aria-label="Admin navigation">
        {links.map(([label, href]) => (
          <Link href={href} key={href} aria-current={(href === "/admin" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`)) ? "page" : undefined}>
            {label}
          </Link>
        ))}
      </nav>
      <Link className="admin-back" href="/">
        <span className="admin-back-icon" aria-hidden="true">←</span>
        <span>Back to homepage</span>
      </Link>
    </aside>
  );
}
