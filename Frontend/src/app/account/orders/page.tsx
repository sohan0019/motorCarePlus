import { CustomerOrders } from "@/components/orders/customer-orders";

export default function MyOrdersPage() {
  return (
    <section className="grid gap-5">
      <h1 className="m-0 text-[30px] font-bold text-black">My orders</h1>
      <CustomerOrders />
    </section>
  );
}

