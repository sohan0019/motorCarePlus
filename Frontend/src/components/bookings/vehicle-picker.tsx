"use client";

import { useEffect, useState } from "react";
import { clientFetch } from "@/lib/api/client";
import { FormField } from "@/components/ui/form-field";
import type { Vehicle } from "@/types/vehicle";

type Result = { data: Vehicle[]; total: number };

export function VehiclePicker({ value, onChange, error }: { value: string; onChange: (vehicle: Vehicle | undefined) => void; error?: string }) {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    clientFetch<Result>("vehicles").then((result) => setVehicles(Array.isArray(result?.data) ? result.data : [])).catch((caught) => setMessage(caught instanceof Error ? caught.message : "Could not load your vehicles.")).finally(() => setLoading(false));
  }, []);
  function choose(id: string) { onChange(vehicles.find((vehicle) => vehicle.id === id)); }
  return <section className="booking-step">
    <div className="booking-step-heading"><span>01</span><div><h2>Choose your vehicle</h2><p>Pick the vehicle you’d like us to service.</p></div></div>
    {loading ? <div className="picker-loading">Loading your vehicles…</div> : vehicles.length ? <div className="choice-grid">{vehicles.map((vehicle) => <button key={vehicle.id} type="button" className={`choice-card ${value === vehicle.id ? "choice-selected" : ""}`} onClick={() => choose(vehicle.id)} aria-pressed={value === vehicle.id}><span className="choice-icon">{vehicle.type === "bike" ? "◉" : "▰"}</span><span><b>{vehicle.model?.make?.name} {vehicle.model?.name}</b><small>{vehicle.year || "Year not added"} · {vehicle.registration_number}</small></span><span className="choice-radio" /></button>)}</div> : <div className="card picker-empty"><p>{message || "Add a vehicle to your garage before booking a service."}</p><a className="button button-secondary" href="/account/vehicles/new">Add a vehicle</a></div>}
    {error ? <p className="form-error" role="alert">{error}</p> : null}
  </section>;
}
