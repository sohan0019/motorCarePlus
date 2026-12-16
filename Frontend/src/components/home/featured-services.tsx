"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { clientFetch } from "@/lib/api/client";
import { formatCurrency } from "@/lib/utils/format";

type Service = { id: number; name: string; description?: string | null; price?: number | string; duration_minutes?: number; vehicle_type?: string; category?: { name?: string } };
const examples: Service[] = [
  { id: 0, name: "Routine servicing", description: "Keep your vehicle running smoothly with regular maintenance.", vehicle_type: "car" },
  { id: 0, name: "Brake inspection", description: "Get a closer look at the parts that help you stop safely.", vehicle_type: "both" },
  { id: 0, name: "Engine diagnostics", description: "Find the source of a warning light or change in performance.", vehicle_type: "both" },
];

export function FeaturedServices() {
  const [services, setServices] = useState<Service[]>([]);
  useEffect(() => { clientFetch<Service[]>("services").then((items) => setServices(Array.isArray(items) ? items.slice(0, 3) : [])).catch(() => setServices([])); }, []);
  const items = services.length ? services : examples;
  return <section className="container page-section featured-section"><div className="section-topline"><div><p className="eyebrow">CARE THAT FITS YOUR RIDE</p><h2 className="section-heading">Popular services</h2><p className="muted">Straightforward care from people who know vehicles.</p></div><Link className="text-link" href="/services">All services <span aria-hidden="true">→</span></Link></div>
    <div className="feature-grid">{items.map((service, index) => <article className="feature-service" key={`${service.id}-${service.name}`}><div className={`service-art service-art-${index + 1}`}><span>{["⌁", "◉", "✦"][index % 3]}</span><small>{service.category?.name ?? "VEHICLE CARE"}</small></div><div className="feature-service-body"><div className="service-meta"><span>{service.vehicle_type === "bike" ? "Motorbike" : service.vehicle_type === "car" ? "Car" : "Car & motorbike"}</span>{service.duration_minutes ? <span>{service.duration_minutes} min</span> : null}</div><h3>{service.name}</h3><p>{service.description || "Professional care to help keep your vehicle in top condition."}</p><div className="feature-service-bottom">{service.price !== undefined ? <strong>{formatCurrency(service.price)}</strong> : <span className="muted">Ask about pricing</span>}<Link href={service.id ? `/book?service_id=${service.id}` : "/book"} aria-label={`Book ${service.name}`}>Book <span aria-hidden="true">→</span></Link></div></div></article>)}</div>
  </section>;
}
