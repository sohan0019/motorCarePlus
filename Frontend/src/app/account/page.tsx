import Link from "next/link";
import { connection } from "next/server";
import { serverFetch } from "@/lib/api/server";
import { readAccessToken } from "@/lib/auth/cookies";
import { decodeSession } from "@/lib/auth/session";
import { formatDate } from "@/lib/utils/format";
import type { Booking } from "@/types/booking";
import type { Vehicle } from "@/types/vehicle";

type ListResult<T> = { data: T[]; total: number };
type DashboardData<T> = { items: T[]; total: number; error: string };

async function loadList<T>(path: string): Promise<DashboardData<T>> {
  try {
    const result = await serverFetch<ListResult<T>>(path);
    return { items: Array.isArray(result?.data) ? result.data : [], total: result?.total ?? 0, error: "" };
  } catch (error) {
    return { items: [], total: 0, error: error instanceof Error ? error.message : "Could not load this information." };
  }
}

function vehicleLabel(vehicle: Vehicle) {
  return [vehicle.model?.make?.name, vehicle.model?.name].filter(Boolean).join(" ") || "Saved vehicle";
}

function bookingLabel(booking: Booking) {
  const vehicle = booking.vehicle;
  return vehicle ? [vehicle.model?.make?.name, vehicle.model?.name].filter(Boolean).join(" ") || booking.vehicle_model : booking.vehicle_model;
}

export default async function AccountDashboardPage() {
  await connection();
  const session = decodeSession(await readAccessToken());
  const [vehiclesResult, bookingsResult] = await Promise.all([
    loadList<Vehicle>("vehicles?limit=100&offset=0"),
    loadList<Booking>("bookings?limit=100&offset=0"),
  ]);
  const bookings = bookingsResult.items.slice(0, 3);
  const activeBookings = bookingsResult.items.filter((booking) => ["pending", "confirmed", "in_progress"].includes(booking.status?.toLowerCase() ?? "")).length;

  return <section className="account-dashboard">
    <div className="account-dashboard-heading">
      <div><p className="eyebrow">CUSTOMER OVERVIEW</p><h1 className="section-heading">Welcome{session?.name ? `, ${session.name.split(" ")[0]}` : " back"}</h1><p className="muted">Your vehicles, service bookings, and account shortcuts in one place.</p></div>
      <Link className="button button-accent" href="/book"><span aria-hidden="true">＋</span>Book a service</Link>
    </div>

    <div className="dashboard-stats">
      <Link className="dashboard-stat" href="/account/vehicles"><span className="dashboard-stat-icon">▰</span><span><small>Vehicles saved</small><strong>{vehiclesResult.error ? "—" : vehiclesResult.total}</strong></span><span className="dashboard-stat-arrow">→</span></Link>
      <Link className="dashboard-stat" href="/account/bookings"><span className="dashboard-stat-icon dashboard-stat-icon-orange">◷</span><span><small>All bookings</small><strong>{bookingsResult.error ? "—" : bookingsResult.total}</strong></span><span className="dashboard-stat-arrow">→</span></Link>
      <Link className="dashboard-stat" href="/account/bookings"><span className="dashboard-stat-icon dashboard-stat-icon-green">✓</span><span><small>Active requests</small><strong>{bookingsResult.error ? "—" : activeBookings}</strong></span><span className="dashboard-stat-arrow">→</span></Link>
    </div>

    <div className="dashboard-content-grid">
      <section className="dashboard-panel">
        <div className="dashboard-panel-heading"><div><p className="eyebrow">STAY UP TO DATE</p><h2>Recent bookings</h2></div><Link className="text-link" href="/account/bookings">All bookings →</Link></div>
        {bookingsResult.error ? <div className="dashboard-message dashboard-message-error"><p>We couldn’t load your bookings.</p><small>{bookingsResult.error}</small></div> : bookings.length ? <div className="dashboard-booking-list">{bookings.map((booking) => <article className="dashboard-booking-row" key={booking.id}>
          <span className="dashboard-booking-icon">⌁</span><div className="dashboard-booking-main"><strong>{booking.service?.name ?? "Vehicle service"}</strong><span>{bookingLabel(booking)}</span><small>{formatDate(`${booking.booking_date}T00:00:00`)} · {booking.start_time?.slice(0, 5) ?? "Time pending"}</small></div><span className={`status-pill status-${booking.status?.toLowerCase() ?? "pending"}`}>{booking.status ?? "Pending"}</span>
        </article>)}</div> : <div className="dashboard-message"><strong>No bookings yet</strong><p>Choose a service and reserve a time that works for you.</p><Link className="text-link" href="/book">Make your first booking →</Link></div>}
      </section>

      <section className="dashboard-panel dashboard-garage-panel">
        <div className="dashboard-panel-heading"><div><p className="eyebrow">YOUR GARAGE</p><h2>My vehicles</h2></div><Link className="text-link" href="/account/vehicles">Manage →</Link></div>
        {vehiclesResult.error ? <div className="dashboard-message dashboard-message-error"><p>We couldn’t load your vehicles.</p><small>{vehiclesResult.error}</small></div> : vehiclesResult.items.length ? <div className="dashboard-vehicle-list">{vehiclesResult.items.slice(0, 3).map((vehicle) => <div className="dashboard-vehicle-row" key={vehicle.id}><span className="dashboard-vehicle-icon">{vehicle.type === "bike" ? "◉" : "▰"}</span><span><strong>{vehicleLabel(vehicle)}</strong><small>{vehicle.year || "Year not added"} · {vehicle.registration_number}</small></span></div>)}</div> : <div className="dashboard-message"><strong>Your garage is empty</strong><p>Save a vehicle to make your next booking quicker.</p><Link className="text-link" href="/account/vehicles">Add a vehicle →</Link></div>}
        <div className="dashboard-garage-footer"><Link href="/parts">Browse spare parts</Link><span>·</span><Link href="/decorations">Shop accessories</Link></div>
      </section>
    </div>
  </section>;
}
