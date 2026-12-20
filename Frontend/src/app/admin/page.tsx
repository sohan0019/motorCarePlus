import { Suspense } from "react";
import Link from "next/link";
import { serverFetch } from "@/lib/api/server";

type AdminDashboard = { users: number; admins: number; bookings: number; orders: number; products: number };

const cards: { key: keyof AdminDashboard; label: string; href: string; icon: string; tone: string }[] = [
  { key: "users", label: "Total users", href: "/admin/users", icon: "◎", tone: "blue" },
  { key: "bookings", label: "Bookings", href: "/admin/bookings", icon: "◷", tone: "orange" },
  { key: "orders", label: "Orders", href: "/admin/orders", icon: "▤", tone: "green" },
  { key: "products", label: "Products", href: "/admin/products", icon: "◈", tone: "purple" },
];

export default function AdminDashboardPage() {
  return (
    <section className="admin-dashboard">
      <div className="admin-dashboard-heading">
        <div>
          <p className="eyebrow">MOTORCARE+ WORKSPACE</p>
          <h1>Admin overview</h1>
          <p>Monitor your platform at a glance and open a workspace section.</p>
        </div>
        <span className="admin-live-badge"><i />Live overview</span>
      </div>
      <Suspense fallback={<div className="admin-dashboard-loading" role="status">Loading dashboard metrics...</div>}>
        <AdminDashboardStats />
      </Suspense>
    </section>
  );
}

async function AdminDashboardStats() {
  let stats: AdminDashboard | null = null;
  let error = "";

  try {
    stats = await serverFetch<AdminDashboard>("admin/dashboard");
  } catch (caught) {
    error = caught instanceof Error ? caught.message : "Could not load dashboard data.";
  }

  return (
    <>
      {error ? (
        <div className="admin-dashboard-error" role="alert">
          <strong>Dashboard data is unavailable</strong>
          <span>{error}</span>
        </div>
      ) : null}
      <div className="admin-stat-grid">
        {cards.map((card) => (
          <Link className="admin-stat-card" href={card.href} key={card.key}>
            <span className={`admin-stat-icon ${card.tone}`}>{card.icon}</span>
            <span className="admin-stat-label">{card.label}</span>
            <strong>{stats ? stats[card.key].toLocaleString() : "—"}</strong>
            <span className="admin-stat-link">Open section <b>→</b></span>
          </Link>
        ))}
      </div>
      <div className="admin-overview-bottom">
        <article className="admin-welcome-card">
          <span className="admin-welcome-mark">M<span>+</span></span>
          <div>
            <p className="eyebrow">ADMIN WORKSPACE</p>
            <h2>Everything in one place</h2>
            <p>Use the workspace menu to manage bookings, services, products, users, and orders.</p>
          </div>
        </article>
        <article className="admin-admin-count">
          <span className="admin-stat-icon blue">♙</span>
          <div>
            <small>Administrators</small>
            <strong>{stats ? stats.admins.toLocaleString() : "—"}</strong>
          </div>
        </article>
      </div>
    </>
  );
}
