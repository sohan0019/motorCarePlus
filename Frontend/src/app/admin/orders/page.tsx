"use client";

import { useEffect, useState } from "react";
import { ErrorState } from "@/components/feedback/error-state";
import { LoadingState } from "@/components/feedback/loading-state";
import { useToast } from "@/components/feedback/toast-provider";
import { StatusPill, fulfilmentLabel } from "@/components/orders/order-card";
import { useApi } from "@/hooks/use-api";
import { clientFetch } from "@/lib/api/client";
import { formatTk } from "@/lib/utils/format";
import type { Order, OrderPage } from "@/types/order";

const PAGE_SIZE = 10;
const FILTERS = [
  ["", "All statuses"],
  ["pending", "Pending"],
  ["paid", "Paid"],
  ["cancelled", "Cancelled"],
] as const;

const th = "px-4 py-5 text-center text-[17px] font-medium text-black";
const td = "px-4 py-5 text-center text-[16px] text-black";
const pageButton = "cursor-pointer rounded-full border border-[#B9B9B9] bg-white px-5 py-1.5 text-[15px] font-medium text-[#1B2BB8] hover:bg-[#F3F5FF] disabled:cursor-not-allowed disabled:text-[#A5A5A5] disabled:hover:bg-white";

type UserSummary = { full_name?: string; email?: string };

export default function AdminOrdersPage() {
  const { toast } = useToast();
  const [status, setStatus] = useState("");
  const [filterOpen, setFilterOpen] = useState(false);
  const [offset, setOffset] = useState(0);
  const query = new URLSearchParams({ limit: String(PAGE_SIZE), offset: String(offset) });
  if (status) query.set("order_status", status);
  const { data, setData, error, loading, reload } = useApi<OrderPage>(`orders?${query.toString()}`);
  const [counts, setCounts] = useState<Record<number, number>>({});
  const [names, setNames] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<number | null>(null);
  const [actionError, setActionError] = useState("");
  const orders = data?.data;

  // The orders list has no customer name or item count, so they are loaded per row.
  useEffect(() => {
    if (!orders || orders.length === 0) return;
    let active = true;
    const userIds = [...new Set(orders.map((order) => order.user_id))];

    Promise.all(
      orders.map((order) =>
        clientFetch<Order>(`orders/${order.id}`)
          .then((detail) => [order.id, (detail.items ?? []).reduce((sum, item) => sum + item.quantity, 0)] as const)
          .catch(() => [order.id, -1] as const),
      ),
    ).then((entries) => {
      if (active) setCounts((previous) => ({ ...previous, ...Object.fromEntries(entries) }));
    });

    Promise.all(
      userIds.map((id) =>
        clientFetch<UserSummary>(`users/${id}`)
          .then((user) => [id, user.full_name || user.email || `User ${id.slice(0, 8)}`] as const)
          .catch(() => [id, `User ${id.slice(0, 8)}`] as const),
      ),
    ).then((entries) => {
      if (active) setNames((previous) => ({ ...previous, ...Object.fromEntries(entries) }));
    });

    return () => {
      active = false;
    };
  }, [orders]);

  async function changeStatus(order: Order, next: "paid" | "cancelled") {
    if (next === "cancelled" && !window.confirm(`Cancel order #${order.id}? Its reserved stock will be released.`)) return;
    setBusy(order.id);
    setActionError("");
    try {
      const updated = await clientFetch<Order>(`orders/${order.id}/status`, { method: "PUT", body: JSON.stringify({ status: next }) });
      if (data) {
        setData({
          ...data,
          data: data.data.map((row) => (row.id === order.id ? { ...row, order_status: updated.order_status, payment: updated.payment } : row)),
        });
      }
      toast(next === "paid" ? `Order #${order.id} marked as paid.` : `Order #${order.id} cancelled.`);
    } catch (caught) {
      setActionError(caught instanceof Error ? caught.message : "Could not update this order.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <section>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="m-0 text-[32px] font-bold text-black">Orders</h1>
        <div className="relative z-20 min-w-[190px]" onKeyDown={(event) => { if (event.key === "Escape") setFilterOpen(false); }} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFilterOpen(false); }}>
          <button
            type="button"
            aria-label={`Order status: ${FILTERS.find(([value]) => value === status)?.[1] ?? "All statuses"}`}
            aria-haspopup="listbox"
            aria-expanded={filterOpen}
            aria-controls="order-status-options"
            onClick={() => setFilterOpen((open) => !open)}
            className={`flex h-11 w-full items-center justify-between gap-4 rounded-xl border bg-white px-4 text-left text-[14px] font-semibold text-[#17324D] shadow-sm transition ${filterOpen ? "border-[#1B5FAA] ring-2 ring-[#1B5FAA]/15" : "border-[#DDE3EA] hover:border-[#B9C9D9]"}`}
          >
            {FILTERS.find(([value]) => value === status)?.[1] ?? "All statuses"}
            <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className={`h-[18px] w-[18px] shrink-0 text-[#718196] transition-transform ${filterOpen ? "rotate-180" : ""}`}><path d="m5 7.5 5 5 5-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
          {filterOpen && <div id="order-status-options" role="listbox" aria-label="Order status" className="absolute right-0 top-full mt-1 w-full min-w-[220px] overflow-hidden rounded-xl border border-[#E0E7EF] bg-white p-1.5 shadow-[0_14px_35px_rgba(16,42,67,0.16)]">
            {FILTERS.map(([value, label]) => {
              const selected = status === value;
              return <button key={value} type="button" role="option" aria-selected={selected} onClick={() => { setStatus(value); setOffset(0); setFilterOpen(false); }} className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-[14px] transition ${selected ? "bg-[#EEF4FC] font-semibold text-[#174A7E]" : "text-[#344B61] hover:bg-[#F5F8FC]"}`}>
                {label}{selected && <span aria-hidden="true" className="font-bold text-[#1B5FAA]">✓</span>}
              </button>;
            })}
          </div>}
        </div>
      </div>

      {actionError ? <p role="alert" className="mb-4 rounded-[12px] bg-[#FFF1F0] px-4 py-2.5 text-[14px] text-[#B42318]">{actionError}</p> : null}

      {error && !data ? (
        <ErrorState message={error} onRetry={reload} />
      ) : !data ? (
        <LoadingState label="Loading orders…" />
      ) : (
        <div className={`transition-opacity ${loading ? "opacity-60" : ""}`} aria-busy={loading}>
          <div className="overflow-x-auto rounded-[28px] border border-[#E0E0E0] bg-white">
            <table className="w-full min-w-[860px] border-collapse">
              <thead>
                <tr className="border-b border-[#C9C9C9]">
                  <th scope="col" className={th}>#</th>
                  <th scope="col" className={th}>Customer</th>
                  <th scope="col" className={th}>Items</th>
                  <th scope="col" className={th}>Total</th>
                  <th scope="col" className={th}>Fulfilment</th>
                  <th scope="col" className={th}>Order</th>
                  <th scope="col" className={th}>Payment</th>
                  <th scope="col" className={th}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.data.length === 0 ? (
                  <tr><td colSpan={8} className="px-4 py-12 text-center text-[16px] text-[#8A8A8A]">No orders found.</td></tr>
                ) : (
                  data.data.map((order) => {
                    const count = counts[order.id];
                    return (
                      <tr key={order.id} className="border-t border-[#C9C9C9] first:border-t-0">
                        <td className={`${td} text-[18px]`}>{order.id}</td>
                        <td className={td}>{names[order.user_id] ?? "…"}</td>
                        <td className={td}>{count === undefined ? "…" : count < 0 ? "—" : count}</td>
                        <td className={`${td} whitespace-nowrap`}>{formatTk(order.total_amount)}</td>
                        <td className={td}>{fulfilmentLabel(order.fulfilment_method)}</td>
                        <td className={td}><StatusPill status={order.order_status} /></td>
                        <td className={td}>{order.payment ? <StatusPill status={order.payment.status} /> : "—"}</td>
                        <td className={td}>
                          {order.order_status === "pending" ? (
                            <div className="flex flex-wrap items-center justify-center gap-2">
                              <button type="button" disabled={busy === order.id} onClick={() => changeStatus(order, "paid")} className="cursor-pointer whitespace-nowrap rounded-full border border-[#2B5FBF] bg-white px-3.5 py-0.5 text-[15px] text-[#2B5FBF] hover:bg-[#F0F5FF] disabled:cursor-wait disabled:opacity-60">Mark paid</button>
                              <button type="button" disabled={busy === order.id} onClick={() => changeStatus(order, "cancelled")} className="cursor-pointer rounded-full border border-[#D14343] bg-white px-3.5 py-0.5 text-[15px] text-[#C93A3A] hover:bg-[#FFF3F3] disabled:cursor-wait disabled:opacity-60">Cancel</button>
                            </div>
                          ) : (
                            <span aria-label="No actions available" className="inline-block h-px w-9 bg-black align-middle" />
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 px-3">
            <p className="m-0 text-[16px] font-semibold text-[#8A8A8A]">
              Showing {data.total === 0 ? 0 : offset + 1}-{offset + data.data.length} of {data.total}
            </p>
            <div className="flex gap-3">
              <button type="button" className={pageButton} disabled={offset === 0 || loading} onClick={() => setOffset(Math.max(0, offset - PAGE_SIZE))}>Previous</button>
              <button type="button" className={pageButton} disabled={offset + PAGE_SIZE >= data.total || loading} onClick={() => setOffset(offset + PAGE_SIZE)}>Next</button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
