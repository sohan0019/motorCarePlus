"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useToast } from "@/components/feedback/toast-provider";
import { clientFetch } from "@/lib/api/client";
import { formatCurrency } from "@/lib/utils/format";
import type { HomeProduct, HomeService } from "@/types/home";

type Catalogue<T> = { items: T[]; total: number | null; error: boolean };
type CatalogueState = { services: Catalogue<HomeService>; parts: Catalogue<HomeProduct>; decorations: Catalogue<HomeProduct> };
const empty = { items: [], total: null, error: false };

async function loadCatalogue<T>(path: string): Promise<Catalogue<T>> {
  try {
    const result = await clientFetch<T[] | { data?: T[]; items?: T[]; total?: number }>(path);
    if (Array.isArray(result)) return { items: result.slice(0, 3), total: null, error: false };
    return { items: (result?.data ?? result?.items ?? []).slice(0, 3), total: result?.total ?? null, error: false };
  } catch {
    return { items: [], total: null, error: true };
  }
}

export function GuestDashboard() {
  const { toast } = useToast();
  const [catalogue, setCatalogue] = useState<CatalogueState>({ services: empty, parts: empty, decorations: empty });
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    Promise.all([
      loadCatalogue<HomeService>("services?limit=3&include_count=true"),
      loadCatalogue<HomeProduct>("parts?limit=3&sort_by=created_at&sort_order=desc"),
      loadCatalogue<HomeProduct>("decorations?limit=3&sort_by=created_at&sort_order=desc"),
    ]).then(([services, parts, decorations]) => {
      if (active) { setCatalogue({ services, parts, decorations }); setLoading(false); }
    });
    return () => { active = false; };
  }, []);

  const sections = [
    { title: "Popular services", key: "services" as const, href: "/services" },
    { title: "Newest parts", key: "parts" as const, href: "/parts" },
    { title: "Newest decorations", key: "decorations" as const, href: "/decorations" },
  ];
  return <div className="container guest-dashboard">
    <nav className="guest-dashboard-nav" aria-label="Guest dashboard navigation">
      <Link href="/dashboard" aria-current="page">Dashboard</Link>
      {["My vehicles", "My bookings", "My orders"].map((name) => <button type="button" key={name} onClick={() => toast(`Please log in first to view ${name.toLowerCase()}.`)}><span>{name}</span><small>Log in</small></button>)}
    </nav>
    <section className="guest-dashboard-main">
      <div><p className="eyebrow">GUEST DASHBOARD</p><h1 className="section-heading">Welcome to MotorCare</h1><p className="muted">You’re browsing as a guest. Sign up when you’re ready to book or buy.</p></div>
      <div className="guest-stats">
        {sections.map(({ key }) => <div key={key}><span>{key === "services" ? "Services available" : key === "parts" ? "Parts listed" : "Decorations listed"}</span><strong>{loading || catalogue[key].total === null ? "—" : catalogue[key].total}</strong></div>)}
        <div><span>Workshop hours</span><strong>9 AM – 6 PM</strong></div>
      </div>
      <div className="guest-unlock"><div><h2>Unlock booking, cart and orders</h2><p>Create an account to save vehicles, book a free slot and track orders.</p></div><div><Link className="button button-accent" href="/register">Create account</Link><Link className="button hero-secondary" href="/login">Log in</Link></div></div>
      <div className="guest-catalogue">{sections.map(({ title, key, href }) => <article key={key} className="dashboard-panel">
        <div className="dashboard-panel-heading"><h2>{title}</h2><Link className="text-link" href={href}>View all →</Link></div>
        {loading ? <p role="status">Loading…</p> : catalogue[key].error ? <p>Unable to load this catalogue.</p> : catalogue[key].items.length ? <ul>{catalogue[key].items.map((item) => <li key={item.id}><div><strong>{item.name}</strong><small>{key === "services" ? ((item as HomeService).duration_minutes ? `${(item as HomeService).duration_minutes} minutes` : "Vehicle service") : (item as HomeProduct).brand?.name ?? "Vehicle product"}</small></div><span>{item.price === undefined ? "—" : formatCurrency(item.price)}</span></li>)}</ul> : <p>Nothing listed yet.</p>}
      </article>)}</div>
    </section>
  </div>;
}
