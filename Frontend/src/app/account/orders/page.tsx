import Link from "next/link";
import { CustomerOrders } from "@/components/orders/customer-orders";

export default function MyOrdersPage() {
  return <section className="account-orders-page">
    <div className="page-title-row">
      <div><p className="eyebrow">YOUR PURCHASE HISTORY</p><h1 className="section-heading">My orders</h1><p className="muted">Track your purchases and review order details.</p></div>
      <Link className="button button-accent" href="/parts"><span aria-hidden="true">＋</span>Make another order</Link>
    </div>
    <CustomerOrders />
  </section>;
}
