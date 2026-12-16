import type { ReactNode } from "react";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
export default function AdminLayout({ children }: { children: ReactNode }) { return <div className="admin-layout"><AdminSidebar /><main className="admin-main">{children}</main></div>; }
