"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { clientFetch } from "@/lib/api/client";
import type { VehicleType } from "@/types/vehicle";

type ServiceOption = { id: number; name: string; vehicle_type: string };

export function QuickBooking() {
  const [services, setServices] = useState<ServiceOption[]>([]);
  const [type, setType] = useState<VehicleType>("car");
  const [service, setService] = useState("");
  useEffect(() => {
    clientFetch<ServiceOption[]>("services").then((items) => setServices(Array.isArray(items) ? items : [])).catch(() => setServices([]));
  }, []);
  const available = services.filter((item) => item.vehicle_type === type || item.vehicle_type === "both");
  const query = new URLSearchParams({ vehicle_type: type, ...(service ? { service_id: service } : {}) });
  return <section className="container quick-booking-wrap"><div className="quick-booking card">
    <div className="quick-booking-title"><span className="quick-icon">↗</span><div><h2>Find your next service</h2><p className="muted">Pick your vehicle and we’ll take it from there.</p></div></div>
    <label className="field" htmlFor="quick-vehicle">Vehicle type<select className="input" id="quick-vehicle" value={type} onChange={(event) => { setType(event.target.value as VehicleType); setService(""); }}><option value="car">Car</option><option value="bike">Motorbike</option></select></label>
    <label className="field" htmlFor="quick-service">Service<select className="input" id="quick-service" value={service} onChange={(event) => setService(event.target.value)}><option value="">Choose a service</option>{available.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
    <Link className="button" href={`/book?${query.toString()}`}>Continue <span aria-hidden="true">→</span></Link>
  </div></section>;
}
