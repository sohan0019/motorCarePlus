import type { ReactNode } from "react";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { AccountNav } from "@/components/layout/account-nav";
export default function AccountLayout({ children }: { children: ReactNode }) { return <><SiteHeader /><div className="container" style={{ paddingTop: 24 }}><AccountNav /></div><main>{children}</main><SiteFooter /></>; }
