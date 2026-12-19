import { redirect } from "next/navigation";

// Cart, delivery, payment method and order summary live together on /cart (see the design).
export default function CheckoutPage() {
  redirect("/cart");
}
