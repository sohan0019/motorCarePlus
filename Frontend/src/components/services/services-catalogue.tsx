"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { clientFetch } from "@/lib/api/client";
import { formatCurrency } from "@/lib/utils/format";
import type { HomeService } from "@/types/home";

type ServiceResponse = HomeService[] | { data?: HomeService[]; items?: HomeService[] };

function ServicesContent() {
  const searchParams = useSearchParams();
  const requestedType = searchParams.get("vehicle_type");
  const vehicleType = requestedType === "car" || requestedType === "bike" ? requestedType : "all";
  const [services, setServices] = useState<HomeService[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    clientFetch<ServiceResponse>("services", { signal: controller.signal })
      .then((result) => setServices(Array.isArray(result) ? result : result.data ?? result.items ?? []))
      .catch((caught: unknown) => {
        if (!controller.signal.aborted) setError(caught instanceof Error ? caught.message : "Could not load services.");
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, []);

  const visibleServices = useMemo(
    () => services.filter((service) => vehicleType === "all" || service.vehicle_type === vehicleType || service.vehicle_type === "both"),
    [services, vehicleType],
  );
  const title = vehicleType === "all" ? "Our services" : `${vehicleType === "car" ? "Car" : "Bike"} services`;

  return (
    <main className="mx-auto w-full max-w-7xl px-5 py-10 sm:px-8 lg:py-14">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="mb-2 text-xs font-extrabold uppercase tracking-[.18em] text-orange-600">Care that fits your ride</p>
          <h1 className="m-0 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">{title}</h1>
          <p className="mb-0 mt-3 max-w-2xl text-base leading-7 text-slate-600">Choose professional care for your vehicle with clear pricing and appointment times.</p>
        </div>
        <div className="flex gap-2 rounded-full border border-slate-200 bg-white p-1.5 shadow-sm" aria-label="Filter services by vehicle">
          {[{ key: "all", label: "All" }, { key: "car", label: "Car" }, { key: "bike", label: "Bike" }].map((option) => (
            <Link key={option.key} href={option.key === "all" ? "/services" : `/services?vehicle_type=${option.key}`} aria-current={vehicleType === option.key ? "page" : undefined} className={`rounded-full px-4 py-2 text-sm font-bold transition ${vehicleType === option.key ? "bg-[#0B1F33] text-white" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"}`}>
              {option.label}
            </Link>
          ))}
        </div>
      </header>

      {loading ? <p role="status" className="rounded-2xl border border-slate-200 bg-white p-8 text-slate-600">Loading services…</p> : null}
      {!loading && error ? <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-800">Services could not be loaded. {error}</div> : null}
      {!loading && !error && visibleServices.length === 0 ? <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center"><h2 className="m-0 text-xl font-bold text-slate-900">No services found</h2><p className="mb-0 mt-2 text-slate-600">Try another vehicle filter or check back soon.</p></div> : null}
      {!loading && !error && visibleServices.length > 0 ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {visibleServices.map((service) => (
            <article key={service.id} className="group flex min-h-64 flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-orange-200 hover:shadow-xl">
              <div className="flex items-center justify-between gap-3">
                <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-800">{service.vehicle_type === "both" ? "Car & bike" : service.vehicle_type === "bike" ? "Bike" : "Car"}</span>
                {service.category?.name ? <span className="text-right text-xs font-semibold text-slate-500">{service.category.name}</span> : null}
              </div>
              <h2 className="mb-2 mt-5 text-xl font-bold leading-snug text-slate-900">{service.name}</h2>
              <p className="m-0 line-clamp-3 text-sm leading-6 text-slate-600">{service.description || "Professional workshop service to keep your vehicle running smoothly."}</p>
              <div className="mt-auto flex items-end justify-between gap-4 border-t border-slate-100 pt-5">
                <div><p className="m-0 text-xs text-slate-500">{service.duration_minutes ? `${service.duration_minutes} minutes` : "Workshop service"}</p><strong className="mt-1 block text-lg font-extrabold text-slate-900">{service.price === undefined ? "Ask for price" : formatCurrency(service.price)}</strong></div>
                <Link href={`/book?service_id=${service.id}`} className="inline-flex min-h-11 items-center justify-center rounded-xl bg-orange-500 px-5 text-sm font-extrabold text-white shadow-sm transition hover:bg-orange-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600">Book service</Link>
              </div>
            </article>
          ))}
        </div>
      ) : null}
    </main>
  );
}

export function ServicesCatalogue() {
  return <Suspense fallback={<main className="mx-auto max-w-7xl px-5 py-12 text-slate-600">Loading services…</main>}><ServicesContent /></Suspense>;
}