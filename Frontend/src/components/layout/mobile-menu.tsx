import Link from "next/link";

export function MobileMenu() {
  return <details className="mobile-menu"><summary aria-label="Open navigation menu"><span></span><span></span><span></span></summary><nav className="mobile-menu-panel" aria-label="Mobile navigation"><Link href="/services">Services</Link><Link href="/parts">Parts</Link><Link href="/book">Book service</Link><Link href="/account/vehicles">My vehicles</Link></nav></details>;
}
