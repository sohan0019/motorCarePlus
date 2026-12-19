"use client";

import Link from "next/link";
import { Suspense, use } from "react";
import { ErrorState } from "@/components/feedback/error-state";
import { LoadingState } from "@/components/feedback/loading-state";
import { StatusPill, canPayOnline, methodLabel } from "@/components/orders/order-card";
import { useApi } from "@/hooks/use-api";
import { formatTk } from "@/lib/utils/format";
import type { Order } from "@/types/order";

type Params = Promise<{ id: string }>;

const rowLabel = "text-[19px] text-[#555]";

export default function OrderConfirmationPage({ params }: { params: Params }) {
  return (
    <div className="min-h-[70vh] bg-[#EDEDED] px-4 py-14">
      <div className="mx-auto w-full max-w-[706px]">
        <Suspense fallback={<LoadingState label="Loading your order…" />}>
          <Confirmation params={params} />
        </Suspense>
      </div>
    </div>
  );
}

function Confirmation({ params }: { params: Params }) {
  const { id } = use(params);
  const { data: order, error, reload } = useApi<Order>(`orders/${id}`);

  if (error && !order) return <ErrorState message={error} onRetry={reload} />;
  if (!order) return <LoadingState label="Loading your order…" />;

  const cancelled = order.order_status === "cancelled";
  const itemCount = (order.items ?? []).reduce((sum, item) => sum + item.quantity, 0);
  const payment = order.payment;

  return (
    <section className="rounded-[24px] border border-[#CFCFCF] bg-white px-8 pb-9 pt-8 text-center">
      <div className={`mx-auto grid h-[98px] w-[98px] place-items-center rounded-full ${cancelled ? "bg-[#FADBDB]" : "bg-[#D3F8D0]"}`} aria-hidden="true">
        {cancelled ? (
          <svg width="46" height="46" viewBox="0 0 24 24" fill="none" stroke="#B42318" strokeWidth="3" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
        ) : (
          <svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#2F6B1F" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12.5l5 5L20 6.5" /></svg>
        )}
      </div>

      <h1 className="m-0 mt-3 text-[32px] font-normal text-black">{cancelled ? "Order cancelled" : "Order placed"}</h1>
      <p className="mx-auto mb-6 mt-2 max-w-[560px] text-[19px] text-[#555]">
        {cancelled
          ? `Order #${order.id} was cancelled and its stock has been released.`
          : `Your order #${order.id} has been created and your stock is reserved.`}
      </p>

      <dl className="m-0 grid gap-3.5 border-y border-[#CFCFCF] py-5 text-left">
        <div className="flex justify-between gap-4">
          <dt className={rowLabel}>Items</dt>
          <dd className="m-0 text-[19px] text-[#555]">{itemCount}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className={rowLabel}>Fulfilment</dt>
          <dd className="m-0 text-right text-[19px] text-[#555]">
            {order.fulfilment_method === "delivery" ? `Delivery to ${order.delivery_address ?? "your address"}` : "Pickup from the workshop"}
          </dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className={rowLabel}>Payment</dt>
          <dd className="m-0 flex flex-wrap items-center justify-end gap-2 text-right text-[19px] text-[#555]">
            {methodLabel(payment?.method)}
            {payment ? <StatusPill status={payment.status} scheme="checkout" size="sm" /> : null}
          </dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-[19px] font-bold text-black">Total</dt>
          <dd className="m-0 text-[19px] font-bold text-black">{formatTk(order.total_amount)}</dd>
        </div>
      </dl>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        {canPayOnline(order) ? (
          <Link href={`/orders/${order.id}/pay`} className="inline-flex items-center justify-center rounded-[18px] border border-[#B8622E] bg-[#C8703A] px-7 py-3.5 text-[19px] font-medium text-black hover:bg-[#B8622E]">Pay now</Link>
        ) : null}
        <Link href="/account/orders" className="inline-flex items-center justify-center rounded-[18px] border border-[#2B3FBF] bg-white px-7 py-3.5 text-[19px] font-semibold text-[#1B2BB8] hover:bg-[#F3F5FF]">View my orders</Link>
      </div>
    </section>
  );
}
