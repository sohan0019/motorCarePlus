import Link from "next/link";
import { LogoutButton } from "@/components/layout/logout-button";

export function MobileMenu({ signedIn, role }: { signedIn: boolean; role?: string }) {
  const isAdmin = role?.toUpperCase() === "ROLE_ADMIN" || role?.toUpperCase() === "ADMIN";
  return <details className="mobile-menu"><summary aria-label="Open navigation menu"><span></span><span></span><span></span></summary><nav className="mobile-menu-panel" aria-label="Mobile navigation"><Link href="/services">Services</Link><Link href="/parts">Parts</Link><Link href="/decorations">Decorations</Link>{signedIn ? <><Link href={isAdmin ? "/admin" : "/account"}>Dashboard</Link>{!isAdmin ? <><Link href="/account/bookings">My bookings</Link><Link href="/cart">Cart</Link></> : null}<LogoutButton /></> : <><Link href="/dashboard">Dashboard</Link><Link href="/login">Log in</Link><Link href="/register">Sign up</Link></>}</nav></details>;
}
