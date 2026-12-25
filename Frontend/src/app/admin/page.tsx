import { Suspense } from "react";
import Link from "next/link";
import { serverFetch } from "@/lib/api/server";

type AdminDashboard = { users: number; admins: number; bookings: number; orders: number; products: number };
const metrics: { key: keyof AdminDashboard; label: string; href: string; icon: string; tone: string }[] = [
  { key: "bookings", label: "Bookings", href: "/admin/bookings", icon: "◷", tone: "orange" },
  { key: "orders", label: "Orders", href: "/admin/orders", icon: "▤", tone: "green" },
  { key: "products", label: "Active products", href: "/admin/products", icon: "◈", tone: "purple" },
  { key: "users", label: "Registered users", href: "/admin/users", icon: "◎", tone: "blue" },
];

export default function AdminDashboardPage() {
  return <section className="admin-dashboard">
    <div className="admin-dashboard-heading">
      <div><p className="eyebrow">MOTORCARE+ WORKSPACE</p><h1>Dashboard</h1><p>What needs your attention today.</p></div>
      <span className="admin-live-badge"><i />Live overview</span>
    </div>
    <Suspense fallback={<div className="admin-dashboard-loading" role="status">Loading dashboard...</div>}><AdminDashboardContent /></Suspense>
  </section>;
}

async function AdminDashboardContent() {
  let stats: AdminDashboard | null = null;
  let error = "";
  try { stats = await serverFetch<AdminDashboard>("admin/dashboard"); }
  catch (caught) { error = caught instanceof Error ? caught.message : "Could not load dashboard data."; }

  return <>
    {error && <div className="admin-dashboard-error" role="alert"><strong>Dashboard data is unavailable</strong><span>{error}</span></div>}
    <div className="admin-stat-grid">
      {metrics.map((metric) => <Link className="admin-stat-card" href={metric.href} key={metric.key}>
        <span className={`admin-stat-icon ${metric.tone}`}>{metric.icon}</span><span className="admin-stat-label">{metric.label}</span>
        <strong>{stats ? stats[metric.key].toLocaleString() : "—"}</strong><span className="admin-stat-link">Open section <b>→</b></span>
      </Link>)}
    </div>
    <div className="admin-dashboard-lower">
      <section className="admin-quick-panel">
        <div><p className="eyebrow">QUICK ACTIONS</p><h2>Manage your workspace</h2><p>Jump straight into the tasks you do most.</p></div>
        <div className="admin-quick-actions">
          <Link href="/admin/services" className="admin-quick-action"><span>＋</span><strong>Add a service</strong><small>Create or update workshop services</small></Link>
          <Link href="/admin/products" className="admin-quick-action"><span>＋</span><strong>Add a product</strong><small>Manage parts and decorations</small></Link>
          <Link href="/admin/catalogue" className="admin-quick-action"><span>＋</span><strong>Add make or model</strong><small>Update vehicle compatibility</small></Link>
        </div>
      </section>
      <aside className="admin-dashboard-admins"><span className="admin-stat-icon blue">♙</span><div><small>Administrators</small><strong>{stats ? stats.admins.toLocaleString() : "—"}</strong></div><Link href="/admin/users">Manage users →</Link></aside>
    </div>
  </>;
}
