import type { ReactNode } from "react";
import { SiteHeader } from "@/components/layout/site-header";

export function AuthShell({ children }: { children: ReactNode }) {
  return <><SiteHeader /><main className="auth-shell">{children}</main></>;
}
