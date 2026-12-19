"use client";

import { useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { CartLine } from "@/components/cart/cart-line";
import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { LoadingState } from "@/components/feedback/loading-state";
import { useToast } from "@/components/feedback/toast-provider";
import { useApi } from "@/hooks/use-api";
import { clientFetch } from "@/lib/api/client";
import { formatTk } from "@/lib/utils/format";
import type { Cart, CartItem, FulfilmentMethod, Order, PaymentMethod } from "@/types/order";

const card = "rounded-[28px] border border-[#CFCFCF] bg-white p-6";
const cardTitle = "m-0 mb-4 text-[20px] font-semibold text-black";

const paymentOptions: { value: PaymentMethod; label: string }[] = [
  { value: "cash_on_delivery", label: "Cash on delivery" },
  { value: "card_simulated", label: "Card (simulated)" },
  { value: "mobile_banking_simulated", label: "Mobile banking (simulated)" },
];

function Radio({ name, value, checked, onChange, children }: { name: string; value: string; checked: boolean; onChange: () => void; children: ReactNode }) {
  return (
    <label className="flex cursor-pointer items-center gap-3 text-[17px] text-black">
      <input className="peer sr-only" type="radio" name={name} value={value} checked={checked} onChange={onChange} />
      <span aria-hidden="true" className="h-3.5 w-3.5 shrink-0 rounded-full border border-[#7A7A7A] bg-[#D9D9D9] peer-checked:border-[#4DB6C4] peer-checked:bg-[#4DB6C4] peer-focus-visible:ring-2 peer-focus-visible:ring-[#2563EB] peer-focus-visible:ring-offset-2" />
      {children}
    </label>
  );
}

export default function CartPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { data: cart, setData, error, reload } = useApi<Cart>("cart");
  const [busy, setBusy] = useState<number | "clear" | null>(null);
  const [fulfilment, setFulfilment] = useState<FulfilmentMethod>("pickup");
  const [address, setAddress] = useState("");
  const [payment, setPayment] = useState<PaymentMethod>("cash_on_delivery");
  const [placing, setPlacing] = useState(false);
  const [message, setMessage] = useState("");

  async function run(key: number | "clear", request: () => Promise<Cart>) {
    setBusy(key);
    setMessage("");
    try {
      setData(await request());
    } catch (caught) {
      setMessage(caught instanceof Error ? caught.message : "Could not update your cart.");
    } finally {
      setBusy(null);
    }
  }

  const changeQuantity = (item: CartItem, quantity: number) =>
    run(item.id, () => clientFetch<Cart>(`cart/items/${item.id}`, { method: "PUT", body: JSON.stringify({ quantity }) }));
  const removeItem = (item: CartItem) => run(item.id, () => clientFetch<Cart>(`cart/items/${item.id}`, { method: "DELETE" }));
  const clearCart = () => run("clear", () => clientFetch<Cart>("cart", { method: "DELETE" }));

  let content: ReactNode;
  if (error && !cart) {
    content = <ErrorState message={error} onRetry={reload} />;
  } else if (!cart) {
    content = <LoadingState label="Loading your cart…" />;
  } else if (cart.items.length === 0) {
    content = <EmptyState title="Your cart is empty" message="Add spare parts or accessories and they will show up here." action={{ href: "/parts", label: "Browse parts" }} />;
  } else {
    const hasProblem = cart.items.some((item) => !item.is_available);

    async function placeOrder() {
      if (fulfilment === "delivery" && !address.trim()) {
        setMessage("Enter your delivery address to continue.");
        return;
      }
      setPlacing(true);
      setMessage("");
      try {
        const order = await clientFetch<Order>("orders/checkout", {
          method: "POST",
          body: JSON.stringify({
            fulfilment_method: fulfilment,
            payment_method: payment,
            ...(fulfilment === "delivery" ? { delivery_address: address.trim() } : {}),
          }),
        });
        toast("Order placed.");
        router.push(`/orders/${order.id}/confirmation`);
      } catch (caught) {
        setMessage(caught instanceof Error ? caught.message : "Could not place your order.");
        setPlacing(false);
      }
    }

    content = (
      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div>
          <ul className="m-0 list-none divide-y divide-[#C9C9C9] rounded-[28px] border border-[#CFCFCF] bg-white px-7 py-0">
            {cart.items.map((item) => (
              <CartLine key={item.id} item={item} busy={busy !== null || placing} onQuantity={changeQuantity} onRemove={removeItem} />
            ))}
          </ul>
          <button type="button" onClick={clearCart} disabled={busy !== null || placing} className="mt-5 cursor-pointer border-0 bg-transparent p-0 pl-4 text-[16px] font-semibold text-[#3B82E6] hover:underline disabled:cursor-wait disabled:opacity-60">
            Clear cart
          </button>
        </div>

        <aside className="grid content-start gap-5">
          <section className={card} aria-labelledby="delivery-title">
            <h2 id="delivery-title" className={cardTitle}>Delivery</h2>
            <div className="grid gap-3">
              <Radio name="fulfilment" value="pickup" checked={fulfilment === "pickup"} onChange={() => setFulfilment("pickup")}>Pickup from the workshop</Radio>
              <Radio name="fulfilment" value="delivery" checked={fulfilment === "delivery"} onChange={() => setFulfilment("delivery")}>Delivery to my address</Radio>
            </div>
            <textarea
              value={address}
              onChange={(event) => setAddress(event.target.value)}
              disabled={fulfilment !== "delivery"}
              maxLength={500}
              rows={3}
              aria-label="Delivery address"
              placeholder="Delivery address (required for delivery)"
              className="mt-4 w-full resize-none rounded-[24px] border border-[#BDBDBD] bg-white px-4 py-3 text-[16px] text-black placeholder:font-semibold placeholder:text-[#9A9A9A] disabled:cursor-not-allowed disabled:bg-[#F6F6F6]"
            />
          </section>

          <section className={card} aria-labelledby="payment-title">
            <h2 id="payment-title" className={cardTitle}>Payment method</h2>
            <div className="grid gap-4">
              {paymentOptions.map((option) => (
                <Radio key={option.value} name="payment" value={option.value} checked={payment === option.value} onChange={() => setPayment(option.value)}>{option.label}</Radio>
              ))}
            </div>
          </section>

          <section className={card} aria-labelledby="summary-title">
            <h2 id="summary-title" className={cardTitle}>Order summary</h2>
            <div className="flex justify-between text-[16px] font-semibold text-[#8A8A8A]">
              <span>Items ({cart.item_count})</span>
              <span>{formatTk(cart.total_amount)}</span>
            </div>
            <div className="my-4 border-t border-[#C9C9C9]" />
            <div className="flex justify-between text-[17px] font-semibold text-black">
              <span>Total</span>
              <span>{formatTk(cart.total_amount)}</span>
            </div>
            {message ? <p role="alert" className="mb-0 mt-4 rounded-[12px] bg-[#FFF1F0] px-3 py-2 text-[14px] text-[#B42318]">{message}</p> : null}
            <button type="button" onClick={placeOrder} disabled={placing || busy !== null || hasProblem} className="mt-5 w-full cursor-pointer rounded-[20px] border border-[#B8622E] bg-[#C8703A] px-6 py-4 text-[20px] font-medium text-black transition hover:bg-[#B8622E] disabled:cursor-not-allowed disabled:opacity-60">
              {placing ? "Placing order…" : "Place order"}
            </button>
            <p className="mb-0 mt-3 text-[13px] font-semibold text-[#8A8A8A]">Stock is reserved when you place the order</p>
          </section>
        </aside>
      </div>
    );
  }

  return (
    <div className="min-h-[70vh] bg-[#EDEDED] py-10">
      <div className="container">
        <h1 className="m-0 mb-6 text-[30px] font-bold text-black">Your cart</h1>
        {message && cart && cart.items.length === 0 ? <p role="alert" className="mb-4 text-[14px] text-[#B42318]">{message}</p> : null}
        {content}
      </div>
    </div>
  );
}
