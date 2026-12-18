import { VehicleWorkspace } from "@/components/vehicles/vehicle-workspace";

export default function VehiclesPage() {
  return <section className="account-vehicles-page">
    <div className="page-title-row"><div><p className="eyebrow">YOUR GARAGE</p><h1 className="section-heading">My vehicles</h1></div></div>
    <VehicleWorkspace />
  </section>;
}
