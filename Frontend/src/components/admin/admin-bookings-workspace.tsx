
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { clientFetch } from "@/lib/api/client";
import { ApiError } from "@/lib/api/errors";

type BookingRow = {
  id: number;
  booking_date: string;
  start_time: string;
  end_time?: string;
  status: string;
  vehicle_type?: string;
  vehicle_model?: string;
  user?: {
    full_name?: string;
    email?: string;
  };
  service?: {
    name?: string;
  };
  vehicle?: {
    registration_number?: string;
    model?: {
      name?: string;
      make?: {
        name?: string;
      };
    };
  };
};

type BookingResponse = {
  data: BookingRow[];
  total: number;
};

const statuses = [
  "pending",
  "confirmed",
  "completed",
  "cancelled",
] as const;

export function AdminBookingsWorkspace() {
  const router = useRouter();

  const [bookings, setBookings] = useState<BookingRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [savingId, setSavingId] = useState<number | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  // Load bookings on page opening and refresh.
  useEffect(() => {
    let active = true;

    clientFetch<BookingResponse>("bookings?limit=100&offset=0")
      .then((result) => {
        if (active) {
          setBookings(result.data ?? []);
        }
      })
      .catch((caught: unknown) => {
        if (!active) return;

        if (caught instanceof ApiError && caught.status === 401) {
          router.replace("/login?next=%2Fadmin%2Fbookings");
          return;
        }

        setError(
          caught instanceof Error
            ? caught.message
            : "Could not load bookings.",
        );
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [router, reloadKey]);

  function refreshBookings() {
    setError("");
    setLoading(true);
    setReloadKey((current) => current + 1);
  }

  async function changeStatus(id: number, status: string) {
    setSavingId(id);
    setError("");

    try {
      const updated = await clientFetch<BookingRow>(
        `bookings/${id}/status`,
        {
          method: "PUT",
          body: JSON.stringify({ status }),
        },
      );

      setBookings((current) =>
        current.map((booking) =>
          booking.id === id
            ? { ...booking, ...updated }
            : booking,
        ),
      );
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Could not update booking status.",
      );
    } finally {
      setSavingId(null);
    }
  }

  const filtered = bookings.filter((booking) => {
    const searchable = [
      booking.id,
      booking.user?.full_name,
      booking.user?.email,
      booking.service?.name,
      booking.vehicle?.registration_number,
      booking.vehicle?.model?.name,
      booking.vehicle_model,
    ]
      .join(" ")
      .toLowerCase();

    return (
      searchable.includes(query.trim().toLowerCase()) &&
      (statusFilter === "all" ||
        booking.status === statusFilter)
    );
  });

  return (
    <section className="admin-workspace">
      <header className="admin-workspace-heading">
        <div>
          <p className="eyebrow">ADMIN WORKSPACE</p>
          <h1>Bookings</h1>
          <p>
            Review customer appointments and keep booking
            statuses up to date.
          </p>
        </div>

        <span className="admin-workspace-count">
          {bookings.length} bookings
        </span>
      </header>

      <div className="admin-toolbar">
        <label className="admin-search">
          <span>Search bookings</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Customer, service, vehicle or ID"
          />
        </label>

        <label className="admin-search admin-filter">
          <span>Booking status</span>
          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value)
            }
          >
            <option value="all">All statuses</option>
            {statuses.map((status) => (
              <option key={status} value={status}>
                {status.replace("_", " ")}
              </option>
            ))}
          </select>
        </label>

        <button
          type="button"
          className="button button-secondary"
          onClick={refreshBookings}
          disabled={loading}
        >
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {error && (
        <p className="admin-alert" role="alert">
          {error}
        </p>
      )}

      {loading ? (
        <div className="admin-panel admin-empty">
          Loading bookings...
        </div>
      ) : filtered.length === 0 ? (
        <div className="admin-panel admin-empty">
          No bookings match your filters.
        </div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Booking</th>
                <th>Customer</th>
                <th>Service</th>
                <th>Vehicle</th>
                <th>Date &amp; time</th>
                <th>Status</th>
                <th>Update</th>
              </tr>
            </thead>

            <tbody>
              {filtered.map((booking) => (
                <tr key={booking.id}>
                  <td>
                    <strong>#{booking.id}</strong>
                  </td>

                  <td>
                    <strong>
                      {booking.user?.full_name ?? "Customer"}
                    </strong>
                    <small>
                      {booking.user?.email ?? "—"}
                    </small>
                  </td>

                  <td>
                    {booking.service?.name ?? "Service"}
                  </td>

                  <td>
                    {booking.vehicle?.model?.make?.name ?? ""}{" "}
                    {booking.vehicle?.model?.name ??
                      booking.vehicle_model ??
                      "—"}
                    <small>
                      {booking.vehicle?.registration_number ??
                        booking.vehicle_type ??
                        ""}
                    </small>
                  </td>

                  <td>
                    {booking.booking_date}
                    <small>
                      {booking.start_time}
                      {booking.end_time
                        ? ` – ${booking.end_time}`
                        : ""}
                    </small>
                  </td>

                  <td>
                    <span
                      className={`admin-status status-${booking.status}`}
                    >
                      {booking.status?.replace("_", " ") ??
                        "unknown"}
                    </span>
                  </td>

                  <td>
                    <select
                      aria-label={`Update booking ${booking.id} status`}
                      value={booking.status}
                      disabled={savingId === booking.id}
                      onChange={(event) =>
                        void changeStatus(
                          booking.id,
                          event.target.value,
                        )
                      }
                    >
                      {statuses.map((status) => (
                        <option key={status} value={status}>
                          {status.replace("_", " ")}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="admin-result-count">
        Showing {filtered.length} of {bookings.length} bookings.
      </p>
    </section>
  );
}
