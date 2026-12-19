"use client";

import Link from "next/link";
import { useState } from "react";
import { useApi } from "@/hooks/use-api";
import { formatDate, formatTk } from "@/lib/utils/format";
import type { Order } from "@/types/order";

const METHOD_LABELS: Record<string, string> = {
  cash_on_delivery: "Cash on delivery",
  card_simulated: "Card (simulated)",
  mobile_banking_simulated: "Mobile banking (simulated)",
};

export const methodLabel = (method?: string | null) => METHOD_LABELS[method ?? ""] ?? "—";
export const fulfilmentLabel = (method?: string | null) => (method === "delivery" ? "Delivery" : "Pickup");
export const statusLabel = (status: string) => status.charAt(0).toUpperCase() + status.slice(1);

/** A pending order paid online (card / mobile banking). Cash on delivery is paid on handover. */
export function canPayOnline(order: Order) {
  return order.order_status === "pending" && order.payment?.status === "pending" && order.payment.method !== "cash_on_delivery";
}

type Scheme = "admin" | "customer" | "checkout" | "pay";

const PILLS: Record<Scheme, Record<string, string>> = {
  admin: {
    pending: "bg-[#F6E7D8] text-[#A8862E]",
    paid: "bg-[#D8F8DC] text-[#3AA856]",
    cancelled: "bg-[#FADBDB] text-[#D14343]",
    failed: "bg-[#FADBDB] text-[#D14343]",
  },
  customer: {
    pending: "bg-[#E6D8D2] text-[#8B7B73]",
    paid: "bg-[#D9E9F2] text-[#6B7F8C]",
    cancelled: "bg-[#F9D5BD] text-[#B8651F]",
    failed: "bg-[#F9D5BD] text-[#B8651F]",
  },
  checkout: {
    pending: "bg-[#F9D5BD] text-[#7A4A28]",
    paid: "bg-[#D8F8DC] text-[#2F7D43]",
    cancelled: "bg-[#FADBDB] text-[#D14343]",
    failed: "bg-[#FADBDB] text-[#D14343]",
  },
  pay: {
    pending: "bg-[#F4E19B] text-[#8B7D3A]",
    paid: "bg-[#D8F8DC] text-[#2F7D43]",
    cancelled: "bg-[#FADBDB] text-[#D14343]",
    failed: "bg-[#FADBDB] text-[#D14343]",
  },
};

export function StatusPill({ status, scheme = "admin", size = "md" }: { status: string; scheme?: Scheme; size?: "sm" | "md" }) {
  const tone = PILLS[scheme][status] ?? "bg-[#E5E5E5] text-[#555]";
  const sizing = size === "sm" ? "px-2.5 py-0.5 text-[12px]" : "px-4 py-1 text-[15px]";
  return <span className={`inline-block rounded-full font-semibold ${sizing} ${tone}`}>{statusLabel(status)}</span>;
}

export function OrderCard({ order, defaultOpen = false }: { order: Order; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  const { data: detail, error, reload } = useApi<Order>(open ? `orders/${order.id}` : null);
  const payable = canPayOnline(order);
  const payment = detail?.payment ?? order.payment;

  return (
    <article className="rounded-[28px] border border-[#CFCFCF] bg-white">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-8 py-5">
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls={`order-${order.id}-details`} className="min-w-[180px] cursor-pointer border-0 bg-transparent p-0 text-left">
          <span className="flex items-center gap-2 text-[19px] font-semibold text-black">
            Order #{order.id}
            <span aria-hidden="true" className={`text-[13px] text-[#8A8A8A] transition-transform ${open ? "rotate-180" : ""}`}>▾</span>
          </span>
          <span className="mt-1 block text-[15px] font-semibold text-[#8A8A8A]">{formatDate(order.created_at)} · {fulfilmentLabel(order.fulfilment_method)}</span>
        </button>
        <div className="flex flex-wrap items-center gap-4">
          <StatusPill status={order.order_status} scheme="customer" />
          <strong className="text-[17px] font-semibold text-black">{formatTk(order.total_amount)}</strong>
          {payable ? <Link href={`/orders/${order.id}/pay`} className="text-[16px] font-semibold text-[#3B82E6] hover:underline">Pay now</Link> : null}
        </div>
      </div>

      {open ? (
        <div id={`order-${order.id}-details`} className="mx-8 border-t border-[#D5D5D5] pb-6">
          {error ? (
            <p role="alert" className="mt-4 text-[15px] text-[#B42318]">
              {error}{" "}
              <button type="button" onClick={reload} className="cursor-pointer border-0 bg-transparent p-0 font-semibold text-[#3B82E6] underline">Try again</button>
            </p>
          ) : !detail ? (
            <p role="status" className="mt-4 text-[15px] font-semibold text-[#8A8A8A]">Loading order details…</p>
          ) : (
            <>
              <ul className="m-0 list-none divide-y divide-[#D5D5D5] p-0">
                {(detail.items ?? []).map((item) => (
                  <li key={item.id} className="flex items-center justify-between gap-4 py-3.5">
                    <span className="text-[17px] font-semibold text-[#8A8A8A]">{item.product_name} x {item.quantity}</span>
                    <span className="text-[16px] text-black">{formatTk(item.line_total)}</span>
                  </li>
                ))}
              </ul>
              <div className="border-t border-[#D5D5D5] pt-4 text-[15px] font-semibold text-[#8A8A8A]">
                <p className="m-0">
                  Payment: {methodLabel(payment?.method)}
                  {payment && payment.status !== "paid" ? ` · ${statusLabel(payment.status)}` : ""}
                  {payment?.transaction_ref ? ` · Ref ${payment.transaction_ref}` : ""}
                </p>
                {detail.delivery_address ? <p className="m-0 mt-1">Deliver to: {detail.delivery_address}</p> : null}
              </div>
            </>
          )}
        </div>
      ) : null}
    </article>
  );
}
