import Link from "next/link";
import { serverFetch } from "@/lib/api/server";
import { formatCurrency } from "@/lib/utils/format";
import type { Booking } from "@/types/booking";

type BookingListResult = { data: Booking[]; total: number };

function bookingVehicle(booking: Booking) {
  const vehicle = booking.vehicle;
  return vehicle ? [vehicle.model?.make?.name, vehicle.model?.name].filter(Boolean).join(" ") || booking.vehicle_model : booking.vehicle_model;
}

function bookingDay(value: string) {
  const date = new Date(`${value}T12:00:00`);
  return {
    weekday: new Intl.DateTimeFormat("en-BD", { weekday: "short" }).format(date),
    day: new Intl.DateTimeFormat("en-BD", { day: "numeric" }).format(date),
    month: new Intl.DateTimeFormat("en-BD", { month: "short", year: "numeric" }).format(date),
  };
}

export default async function MyBookingsPage() {
  let bookings: Booking[] = [];
  let total = 0;
  let error = "";
  try {
    const result = await serverFetch<BookingListResult>("bookings?limit=100&offset=0");
    bookings = Array.isArray(result?.data) ? result.data : [];
    total = result?.total ?? bookings.length;
  } catch (caught) {
    error = caught instanceof Error ? caught.message : "Could not load your bookings.";
  }

  return <section className="account-bookings-page">
    <div className="page-title-row"><div><p className="eyebrow">YOUR SERVICE HISTORY</p><h1 className="section-heading">My bookings</h1><p className="muted">Review appointment times and the latest status for each service.</p></div><Link className="button button-accent" href="/book"><span aria-hidden="true">＋</span>Book a service</Link></div>
    {!error ? <p className="bookings-count">{total} {total === 1 ? "booking" : "bookings"}</p> : null}
    {error ? <div className="dashboard-panel bookings-error"><span className="bookings-error-icon">!</span><div><h2>Bookings are unavailable</h2><p>{error}</p><Link className="text-link" href="/account">Return to your dashboard →</Link></div></div> : bookings.length ? <div className="account-booking-list">{bookings.map((booking) => <article className="account-booking-card" key={booking.id}>
      <div className="account-booking-date"><span>{bookingDay(booking.booking_date).weekday}</span><strong>{bookingDay(booking.booking_date).day}</strong><small>{bookingDay(booking.booking_date).month}</small></div>
      <div className="account-booking-detail"><p className="eyebrow">BOOKING #{booking.id}</p><h2>{booking.service?.name ?? "Vehicle service"}</h2><p>{bookingVehicle(booking)}{booking.vehicle?.registration_number ? ` · ${booking.vehicle.registration_number}` : ""}</p><span className="account-booking-time">{booking.start_time?.slice(0, 5) ?? "Time pending"}{booking.end_time ? ` – ${booking.end_time.slice(0, 5)}` : ""}</span></div>
      <div className="account-booking-side"><span className={`status-pill status-${booking.status?.toLowerCase() ?? "pending"}`}>{booking.status ?? "Pending"}</span>{booking.service?.price !== undefined ? <strong className="account-booking-price">{formatCurrency(booking.service.price)}</strong> : null}</div>
    </article>)}</div> : <div className="dashboard-panel bookings-empty"><span className="bookings-empty-icon">◷</span><h2>No bookings yet</h2><p>Your confirmed appointments will appear here. Start by choosing a service and a free time slot.</p><Link className="button button-accent" href="/book">Find a service</Link></div>}
  </section>;
}
