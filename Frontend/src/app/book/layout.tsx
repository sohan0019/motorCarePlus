import type { ReactNode } from "react";
import { CustomerShell } from "@/components/layout/customer-shell";
export default function BookLayout({ children }: { children: ReactNode }) { return <CustomerShell>{children}</CustomerShell>; }
