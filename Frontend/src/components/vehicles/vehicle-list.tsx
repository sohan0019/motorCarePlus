"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { clientFetch } from "@/lib/api/client";
import { ApiError } from "@/lib/api/errors";
import { VehicleCard } from "@/components/vehicles/vehicle-card";
import { Button } from "@/components/ui/button";
import type { Vehicle } from "@/types/vehicle";

type VehicleResult = { data: Vehicle[]; total: number };

export function VehicleList({ refreshVersion = 0 }: { refreshVersion?: number }) {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [removing, setRemoving] = useState("");
  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const result = await clientFetch<VehicleResult>("vehicles");
      setVehicles(Array.isArray(result?.data) ? result.data : []);
    } catch (caught) { setError(caught instanceof ApiError ? caught.message : "Could not load your vehicles."); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => {
    let active = true;
    clientFetch<VehicleResult>("vehicles", { cache: "no-store" }).then((result) => { if (active) { setVehicles(Array.isArray(result?.data) ? result.data : []); setError(""); } })
      .catch((caught) => { if (active) setError(caught instanceof ApiError ? caught.message : "Could not load your vehicles."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [refreshVersion]);
  async function remove(vehicle: Vehicle) {
    if (!window.confirm(`Remove ${vehicle.model?.name ?? "this vehicle"} from your garage?`)) return;
    setRemoving(vehicle.id);
    try { await clientFetch(`vehicles/${encodeURIComponent(vehicle.id)}`, { method: "DELETE" }); setVehicles((current) => current.filter((item) => item.id !== vehicle.id)); }
    catch (caught) { setError(caught instanceof ApiError ? caught.message : "Could not remove this vehicle."); }
    finally { setRemoving(""); }
  }
  if (loading) return <div className="card state-card">Loading your garage…</div>;
  if (error && vehicles.length === 0) return <div className="card state-card"><p className="muted">{error}</p><Button variant="secondary" onClick={() => void load()}>Try again</Button></div>;
  if (vehicles.length === 0) return <div className="card empty-garage"><div className="empty-garage-icon">▰</div><h2>Your garage is ready</h2><p className="muted">Add your car or motorbike to make service bookings quicker.</p><Link className="button" href="/account/vehicles/new">Add your first vehicle</Link></div>;
  return <div className="vehicle-list">{error ? <p className="form-error" role="alert">{error}</p> : null}{vehicles.map((vehicle) => <VehicleCard key={vehicle.id} vehicle={vehicle} removing={removing === vehicle.id} onRemove={() => void remove(vehicle)} />)}</div>;
}
