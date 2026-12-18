"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { clientFetch } from "@/lib/api/client";
import { formatCurrency, formatDate } from "@/lib/utils/format";

type OrderItem = { id: number; quantity: number; unit_price: string; product?: { name?: string } };
type Order = {
  id: number;
  created_at: string;
  total_amount: string;
  order_status: string;
  fulfilment_method: string;
  delivery_address?: string | null;
  payment?: { method: string; status: string; paid_at?: string | null } | null;
  items?: OrderItem[];
};
type OrderPage = { data: Order[]; total: number };
const PAGE_SIZE = 10;
const label = (value: string) => value.replace(/_/g, " ").replace(/^./, (letter) => letter.toUpperCase());

function OrderCard({ order }: { order: Order }) {
  const [expanded, setExpanded] = useState(false);
  const [detail, setDetail] = useState<Order | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function toggle() {
    setExpanded(!expanded);
    if (expanded || detail) return;
    setLoading(true);
    setError("");
    try {
      setDetail(await clientFetch<Order>(`orders/${order.id}`));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not load order details.");
    } finally {
      setLoading(false);
    }
  }

  return <article className="customer-order-card">
    <div className="customer-order-header">
      <div><p className="eyebrow">ORDER #{order.id}</p><h2>Order #{order.id}</h2><p className="customer-order-date">Placed {formatDate(order.created_at)} · {label(order.fulfilment_method)}</p></div>
      <div className="customer-order-meta"><span className={`status-pill status-${order.order_status.toLowerCase()}`}>{label(order.order_status)}</span><strong>{formatCurrency(order.total_amount)}</strong></div>
    </div>
    <button className="order-expand" type="button" aria-expanded={expanded} onClick={toggle}>{expanded ? "Hide details" : "View details"} <span aria-hidden="true">{expanded ? "−" : "+"}</span></button>
    {expanded ? <div className="customer-order-details">
      {loading ? <p>Loading order details…</p> : error ? <p className="form-error" role="alert">{error} Close and reopen to retry.</p> : detail ? <>
        <h3>Items</h3>
        {detail.items?.length ? <ul>{detail.items.map((item) => <li key={item.id}><span>{item.product?.name ?? "Product"} <small>× {item.quantity}</small></span><strong>{formatCurrency(Number(item.unit_price) * item.quantity)}</strong></li>)}</ul> : <p>No item details available.</p>}
        <div className="order-detail-meta"><span>Payment · {detail.payment ? `${label(detail.payment.method)} · ${label(detail.payment.status)}` : "Not available"}</span>{detail.delivery_address ? <span>Delivery · {detail.delivery_address}</span> : null}</div>
      </> : null}
    </div> : null}
  </article>;
}

export function CustomerOrders() {
  const [offset, setOffset] = useState(0);
  const [result, setResult] = useState<OrderPage | null>(null);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    let active = true;
    clientFetch<OrderPage>(`orders?limit=${PAGE_SIZE}&offset=${offset}`)
      .then((data) => { if (active) { setResult(data); setError(""); } })
      .catch((caught) => { if (active) setError(caught instanceof Error ? caught.message : "Could not load your orders."); });
    return () => { active = false; };
  }, [offset, retry]);

  function changePage(next: number) {
    setResult(null);
    setError("");
    setOffset(next);
  }

  if (error) return <div className="dashboard-panel"><p className="form-error" role="alert">{error}</p><button className="button button-secondary" onClick={() => { setError(""); setRetry(retry + 1); }}>Try again</button></div>;
  if (!result) return <div className="dashboard-panel" role="status">Loading your orders…</div>;
  if (!result.data.length) return <div className="dashboard-panel bookings-empty"><span className="bookings-empty-icon" aria-hidden="true">▤</span><h2>No orders yet</h2><p>Your parts and accessory purchases will appear here.</p><Link className="button button-accent" href="/parts">Explore parts</Link></div>;
  return <div className="customer-orders">
    <p className="bookings-count">{result.total} {result.total === 1 ? "order" : "orders"}</p>
    {result.data.map((order) => <OrderCard key={order.id} order={order} />)}
    {result.total > PAGE_SIZE ? <div className="order-pagination"><button className="button button-secondary" disabled={offset === 0} onClick={() => changePage(Math.max(0, offset - PAGE_SIZE))}>Previous</button><span>Page {Math.floor(offset / PAGE_SIZE) + 1}</span><button className="button button-secondary" disabled={offset + PAGE_SIZE >= result.total} onClick={() => changePage(offset + PAGE_SIZE)}>Next</button></div> : null}
  </div>;
}
