"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { clientFetch } from "@/lib/api/client";
import { formatCurrency, formatDate } from "@/lib/utils/format";
import type { Booking } from "@/types/booking";

type BookingResponse = Booking[] | { data?: Booking[]; items?: Booking[]; total?: number };

function statusStyle(status?: string) {
  switch ((status ?? "pending").toLowerCase()) {
    case "confirmed": return "bg-blue-50 text-blue-800 ring-blue-200";
    case "completed": return "bg-emerald-50 text-emerald-800 ring-emerald-200";
    case "cancelled": return "bg-red-50 text-red-800 ring-red-200";
    case "in_progress": return "bg-violet-50 text-violet-800 ring-violet-200";
    default: return "bg-amber-50 text-amber-800 ring-amber-200";
  }
}

export function MyBookings() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    clientFetch<BookingResponse>("bookings?limit=100&offset=0", { signal: controller.signal })
      .then((result) => {
        const items = Array.isArray(result) ? result : result.data ?? result.items ?? [];
        setBookings(items);
        setTotal(Array.isArray(result) ? items.length : result.total ?? items.length);
      })
      .catch((caught: unknown) => {
        if (!controller.signal.aborted) setError(caught instanceof Error ? caught.message : "Could not load your bookings.");
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, []);

  return (
    <section className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-5">
        <div><p className="mb-2 text-xs font-extrabold uppercase tracking-[.18em] text-orange-600">Your service history</p><h1 className="m-0 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">My bookings</h1><p className="mb-0 mt-3 text-base text-slate-600">Review appointment times and the latest status for each service.</p></div>
        <Link href="/book" className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-orange-500 px-5 font-extrabold text-white shadow-sm transition hover:bg-orange-600"><span aria-hidden="true">＋</span>Book a service</Link>
      </header>

      {!loading && !error ? <p className="m-0 text-sm font-semibold text-slate-500">{total} {total === 1 ? "booking" : "bookings"}</p> : null}
      {loading ? <div role="status" className="rounded-2xl border border-slate-200 bg-white p-8 text-slate-600">Loading your bookings…</div> : null}
      {!loading && error ? <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-800"><h2 className="m-0 text-lg font-bold">Bookings are unavailable</h2><p className="mb-0 mt-2">{error}</p></div> : null}
      {!loading && !error && bookings.length === 0 ? <div className="rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center shadow-sm"><span aria-hidden="true" className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-blue-50 text-2xl text-blue-700">◷</span><h2 className="mb-0 mt-4 text-xl font-bold text-slate-900">No bookings yet</h2><p className="mx-auto mb-5 mt-2 max-w-lg text-slate-600">Your appointments will appear here once you book a service.</p><Link href="/book" className="inline-flex min-h-11 items-center rounded-xl bg-orange-500 px-5 font-bold text-white hover:bg-orange-600">Find a service</Link></div> : null}
      {!loading && !error && bookings.length > 0 ? <div className="space-y-4">{bookings.map((booking) => <article key={booking.id} className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-slate-300 hover:shadow-md sm:grid-cols-[76px_minmax(0,1fr)_auto] sm:items-center sm:p-6">
        <div className="grid h-[76px] content-center justify-items-center rounded-xl border border-blue-100 bg-blue-50 text-blue-900"><span className="text-xs font-bold uppercase">{new Intl.DateTimeFormat("en", { weekday: "short" }).format(new Date(`${booking.booking_date}T12:00:00`))}</span><strong className="text-2xl leading-tight">{new Intl.DateTimeFormat("en", { day: "numeric" }).format(new Date(`${booking.booking_date}T12:00:00`))}</strong><span className="text-xs">{new Intl.DateTimeFormat("en", { month: "short", year: "numeric" }).format(new Date(`${booking.booking_date}T12:00:00`))}</span></div>
        <div className="min-w-0"><p className="mb-1 text-xs font-extrabold uppercase tracking-wider text-blue-700">Booking #{booking.id}</p><h2 className="m-0 text-lg font-bold text-slate-900">{booking.service?.name ?? "Vehicle service"}</h2><p className="mb-0 mt-1 text-sm text-slate-600">{booking.vehicle?.model?.make?.name} {booking.vehicle?.model?.name}{booking.vehicle?.registration_number ? ` · ${booking.vehicle.registration_number}` : booking.vehicle_model ? ` · ${booking.vehicle_model}` : ""}</p><p className="mb-0 mt-2 text-sm font-semibold text-slate-700">{booking.start_time?.slice(0, 5) ?? "Time pending"}{booking.end_time ? ` – ${booking.end_time.slice(0, 5)}` : ""}</p></div>
        <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end"><span className={`rounded-full px-3 py-1.5 text-xs font-bold capitalize ring-1 ring-inset ${statusStyle(booking.status)}`}>{(booking.status ?? "Pending").replaceAll("_", " ")}</span>{booking.service?.price !== undefined ? <strong className="text-base font-extrabold text-slate-900">{formatCurrency(booking.service.price)}</strong> : null}<small className="text-slate-500">{formatDate(booking.booking_date)}</small></div>
      </article>)}</div> : null}
    </section>
  );
}