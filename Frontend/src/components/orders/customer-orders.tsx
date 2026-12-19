"use client";

import { useState } from "react";
import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { LoadingState } from "@/components/feedback/loading-state";
import { OrderCard } from "@/components/orders/order-card";
import { useApi } from "@/hooks/use-api";
import type { OrderPage } from "@/types/order";

const PAGE_SIZE = 10;
const pageButton = "cursor-pointer rounded-full border border-[#B9B9B9] bg-white px-5 py-1.5 text-[15px] font-medium text-[#1B2BB8] hover:bg-[#F3F5FF] disabled:cursor-not-allowed disabled:text-[#A5A5A5] disabled:hover:bg-white";

export function CustomerOrders() {
  const [offset, setOffset] = useState(0);
  const { data, error, loading, reload } = useApi<OrderPage>(`orders?limit=${PAGE_SIZE}&offset=${offset}`);

  if (error && !data) return <ErrorState message={error} onRetry={reload} />;
  if (!data) return <LoadingState label="Loading your orders…" />;
  if (data.total === 0) return <EmptyState title="No orders yet" message="Your parts and accessory purchases will appear here." action={{ href: "/parts", label: "Explore parts" }} />;

  const from = offset + 1;
  const to = offset + data.data.length;

  return (
    <div className={`grid gap-4 transition-opacity ${loading ? "opacity-60" : ""}`} aria-busy={loading}>
      {data.data.map((order, index) => (
        <OrderCard key={order.id} order={order} defaultOpen={offset === 0 && index === 0} />
      ))}
      <div className="flex flex-wrap items-center justify-between gap-3 px-2">
        <p className="m-0 text-[15px] font-semibold text-[#8A8A8A]">Showing {from}-{to} of {data.total}</p>
        {data.total > PAGE_SIZE ? (
          <div className="flex gap-3">
            <button type="button" className={pageButton} disabled={offset === 0 || loading} onClick={() => setOffset(Math.max(0, offset - PAGE_SIZE))}>Previous</button>
            <button type="button" className={pageButton} disabled={offset + PAGE_SIZE >= data.total || loading} onClick={() => setOffset(offset + PAGE_SIZE)}>Next</button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
