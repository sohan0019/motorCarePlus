import type { Vehicle } from "@/types/vehicle";
import { formatDate } from "@/lib/utils/format";

export function VehicleCard({ vehicle, onRemove, removing = false }: { vehicle: Vehicle; onRemove: () => void; removing?: boolean }) {
  const make = vehicle.model?.make?.name;
  const model = [make, vehicle.model?.name].filter(Boolean).join(" ") || "Saved vehicle";
  return <article className="card vehicle-card">
    <div className="vehicle-icon" aria-hidden="true">{vehicle.type === "bike" ? "◉" : "▰"}</div>
    <div className="vehicle-card-main"><p className="vehicle-kind">{vehicle.type === "bike" ? "MOTORBIKE" : "CAR"}</p><h2>{model}</h2><p className="muted">{vehicle.year || "Year not added"} · {vehicle.registration_number}</p><span className="vehicle-added">{vehicle.created_at ? `Added ${formatDate(vehicle.created_at)}` : "Date unavailable"}</span></div>
    <button className="text-button danger" onClick={onRemove} type="button" disabled={removing}>{removing ? "Removing…" : "Remove"}</button>
  </article>;
}
