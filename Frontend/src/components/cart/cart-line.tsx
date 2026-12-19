"use client";

import Image from "next/image";
import { formatTk } from "@/lib/utils/format";
import type { CartItem } from "@/types/order";

function imageSource(value: string) {
  if (/^https?:\/\//i.test(value)) {
    try {
      const url = new URL(value);
      if (url.pathname.startsWith("/uploads/")) return `/api${url.pathname}${url.search}`;
      return value;
    } catch {
      return value;
    }
  }
  return `/api/${value.replace(/^\/+/, "")}`;
}

type Props = {
  item: CartItem;
  busy: boolean;
  onQuantity: (item: CartItem, quantity: number) => void;
  onRemove: (item: CartItem) => void;
};

const stepButton = "grid h-7 w-7 place-items-center rounded-full text-[18px] font-semibold leading-none text-black hover:bg-[#EDEDED] disabled:cursor-not-allowed disabled:text-[#B5B5B5] disabled:hover:bg-transparent";

export function CartLine({ item, busy, onQuantity, onRemove }: Props) {
  const problem = !item.is_available
    ? item.stock < 1
      ? "Out of stock. Remove it to continue."
      : `Only ${item.stock} in stock. Lower the quantity to continue.`
    : "";

  return (
    <li className="flex flex-wrap items-center gap-x-5 gap-y-4 py-6">
      <div className="relative h-[82px] w-[70px] shrink-0 overflow-hidden rounded-[20px] border border-[#B9B1C0] bg-[#CBC4D0]">
        {item.image_url ? <Image src={imageSource(item.image_url)} alt="" fill sizes="70px" unoptimized className="object-cover" /> : null}
      </div>

      <div className="min-w-[170px] flex-1">
        <h2 className="m-0 text-[19px] font-semibold text-black">{item.name}</h2>
        <p className="m-0 mt-1 text-[15px] font-semibold text-[#8A8A8A]">
          {formatTk(item.unit_price)} each · {item.stock} in stock
        </p>
        {problem ? <p role="alert" className="m-0 mt-1 text-[13px] font-medium text-[#B42318]">{problem}</p> : null}
        <button type="button" onClick={() => onRemove(item)} disabled={busy} className="mt-1 cursor-pointer border-0 bg-transparent p-0 text-[13px] font-medium text-[#8A8A8A] underline hover:text-[#B42318] disabled:cursor-wait">
          Remove
        </button>
      </div>

      <div className="flex items-center gap-4 rounded-full border border-[#9A9A9A] bg-white px-3 py-1" aria-label={`Quantity of ${item.name}`}>
        <button type="button" className={stepButton} aria-label={`Decrease quantity of ${item.name}`} disabled={busy || item.quantity <= 1} onClick={() => onQuantity(item, item.quantity - 1)}>−</button>
        <span className="min-w-4 text-center text-[17px] font-semibold" aria-live="polite">{item.quantity}</span>
        <button type="button" className={stepButton} aria-label={`Increase quantity of ${item.name}`} disabled={busy || item.quantity >= item.stock} onClick={() => onQuantity(item, item.quantity + 1)}>+</button>
      </div>

      <strong className="w-[120px] text-right text-[17px] font-semibold text-black">{formatTk(item.line_total)}</strong>
    </li>
  );
}
