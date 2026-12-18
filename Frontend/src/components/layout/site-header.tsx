import { Suspense } from "react";
import Link from "next/link";
import { APP_NAME } from "@/lib/constants";
import { UserSession } from "@/components/layout/user-session";
import { HeaderNavigation } from "@/components/layout/header-navigation";

export function SiteHeader() {
  return <header className="site-header"><div className="container header-inner">
    <Link className="brand" href="/" aria-label={`${APP_NAME} home`}><span className="brand-wordmark">MotorCare<span>+</span></span></Link>
    <Suspense fallback={<HeaderNavigation signedIn={false} />}><UserSession /></Suspense>
  </div></header>;
}
