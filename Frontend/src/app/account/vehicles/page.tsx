import Link from "next/link";
import { VehicleList } from "@/components/vehicles/vehicle-list";

export default function VehiclesPage() {
  return <section className="container page-section">
    <div className="page-title-row"><div><p className="eyebrow">YOUR GARAGE</p><h1 className="section-heading">My vehicles</h1><p className="muted">Keep your vehicle details together for easier service bookings.</p></div><Link className="button" href="/account/vehicles/new">＋ Add vehicle</Link></div>
    <VehicleList />
  </section>;
}
