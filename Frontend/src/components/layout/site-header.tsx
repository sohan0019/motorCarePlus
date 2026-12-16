import Link from "next/link";
import { APP_NAME } from "@/lib/constants";
import { MobileMenu } from "@/components/layout/mobile-menu";
import { UserMenu } from "@/components/layout/user-menu";
import { readAccessToken } from "@/lib/auth/cookies";
import { decodeSession } from "@/lib/auth/session";

export async function SiteHeader() {
  const session = decodeSession(await readAccessToken());
  return <header className="site-header"><div className="container header-inner">
    <Link className="brand" href="/"><span className="brand-mark" aria-hidden="true">M</span>{APP_NAME}</Link>
    <nav className="nav-links nav-hide-mobile" aria-label="Main navigation"><Link href="/services">Services</Link><Link href="/parts">Parts</Link><Link href="/book">Book service</Link></nav>
    <div className="header-actions"><UserMenu signedIn={!!session} /><MobileMenu /></div>
  </div></header>;
}
