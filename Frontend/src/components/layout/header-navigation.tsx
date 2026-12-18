import Link from "next/link";
import { MobileMenu } from "@/components/layout/mobile-menu";
import { UserMenu } from "@/components/layout/user-menu";

export function HeaderNavigation({ signedIn, role }: { signedIn: boolean; role?: string }) {
  return <>
    <nav className="nav-links nav-hide-mobile" aria-label="Main navigation">
      <Link href="/services">Services</Link><Link href="/parts">Parts</Link><Link href="/decorations">Decorations</Link>
      {signedIn ? <><Link href="/account/bookings">My bookings</Link><Link href="/cart">Cart</Link></> : <Link href="/dashboard">Dashboard</Link>}
    </nav>
    <div className="header-actions"><UserMenu signedIn={signedIn} role={role} /><MobileMenu signedIn={signedIn} role={role} /></div>
  </>;
}
