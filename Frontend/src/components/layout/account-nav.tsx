"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [["Overview", "/account"], ["Profile", "/account/profile"], ["Vehicles", "/account/vehicles"], ["Bookings", "/account/bookings"], ["Orders", "/account/orders"]];

export function AccountNav() {
  const pathname = usePathname();
  return <nav className="account-nav" aria-label="Account navigation"><p>MY ACCOUNT</p>{links.map(([label, href]) => <Link href={href} key={href} aria-current={pathname === href ? "page" : undefined}>{label === "Bookings" ? "My bookings" : label === "Orders" ? "My orders" : label === "Vehicles" ? "My vehicles" : label}</Link>)}</nav>;
}
