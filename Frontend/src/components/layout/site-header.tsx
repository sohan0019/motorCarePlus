import { Suspense } from "react";
import Link from "next/link";
import { APP_NAME } from "@/lib/constants";
import { MobileMenu } from "@/components/layout/mobile-menu";
import { UserSession } from "@/components/layout/user-session";

export function SiteHeader() {
  return <header className="site-header"><div className="container header-inner">
    <Link className="brand" href="/"><span className="brand-mark" aria-hidden="true">M</span>{APP_NAME}</Link>
    <nav className="nav-links nav-hide-mobile" aria-label="Main navigation"><Link href="/services">Services</Link><Link href="/parts">Parts</Link><Link href="/book">Book service</Link></nav>
    <div className="header-actions"><Suspense fallback={<Link className="header-account" href="/login">Sign in</Link>}><UserSession /></Suspense><MobileMenu /></div>
  </div></header>;
}
