
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { clientFetch } from "@/lib/api/client";
import { ApiError } from "@/lib/api/errors";
import { useToast } from "@/components/feedback/toast-provider";

type AddToCartButtonProps = {
  productId: number;
  productName: string;
  quantity?: number;
  disabled?: boolean;
  demoMode?: boolean;
};

export function AddToCartButton({
  productId,
  productName,
  quantity = 1,
  disabled = false,
  demoMode = false,
}: AddToCartButtonProps) {
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  async function addToCart() {
    const safeQuantity = Math.max(1, Math.floor(quantity));

    if (demoMode) {
      toast(
        `Demo preview: ${safeQuantity} × ${productName}. Connect the backend to save cart items.`,
      );
      return;
    }

    setBusy(true);

    try {
      await clientFetch("cart/items", {
        method: "POST",
        body: JSON.stringify({
          product_id: productId,
          quantity: safeQuantity,
        }),
      });

      toast(`${productName} added to your cart.`);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        router.push("/login?next=%2Fcart");
      } else {
        toast(
          error instanceof Error
            ? error.message
            : "Could not add this item to your cart.",
        );
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      className="button button-accent"
      type="button"
      onClick={addToCart}
      disabled={busy || disabled}
    >
      {busy ? "Adding..." : disabled ? "Out of stock" : "Add to cart"}
    </button>
  );
}
