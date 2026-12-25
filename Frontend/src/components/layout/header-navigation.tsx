import Link from "next/link";
import { MobileMenu } from "@/components/layout/mobile-menu";
import { UserMenu } from "@/components/layout/user-menu";

export function HeaderNavigation({ signedIn, role }: { signedIn: boolean; role?: string }) {
  const isAdmin = role?.toUpperCase() === "ROLE_ADMIN" || role?.toUpperCase() === "ADMIN";
  return <>
    <nav className="nav-links nav-hide-mobile" aria-label="Main navigation">
      <Link href="/services">Services</Link><Link href="/parts">Parts</Link><Link href="/decorations">Decorations</Link>
      {signedIn && !isAdmin ? <><Link href="/account/bookings">My bookings</Link><Link href="/cart">Cart</Link></> : !signedIn ? <Link href="/dashboard">Dashboard</Link> : null}
    </nav>
    <div className="header-actions"><UserMenu signedIn={signedIn} role={role} /><MobileMenu signedIn={signedIn} role={role} /></div>
  </>;
}
