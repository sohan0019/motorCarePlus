"use client";

import { useEffect, useState } from "react";
import { clientFetch } from "@/lib/api/client";
import { formatCurrency } from "@/lib/utils/format";
import type { VehicleType } from "@/types/vehicle";

export type BookingService = { id: number; name: string; description?: string | null; price: string | number; duration_minutes: number; vehicle_type: string; category?: { name?: string } };

export function ServicePicker({ vehicleType, value, initialServiceId, onChange, error }: { vehicleType?: VehicleType; value: string; initialServiceId?: string; onChange: (service?: BookingService) => void; error?: string }) {
  const [result, setResult] = useState<{ key: string; services: BookingService[]; message: string }>({ key: "", services: [], message: "" });
  const key = vehicleType ?? "all";
  useEffect(() => {
    let active = true;
    clientFetch<BookingService[]>(vehicleType ? `services?vehicle_type=${vehicleType}` : "services").then((items) => {
      if (!active) return;
      const available = Array.isArray(items) ? items : [];
      setResult({ key, services: available, message: "" });
      const preselected = initialServiceId && available.find((item) => String(item.id) === initialServiceId);
      if (preselected) onChange(preselected);
    }).catch((caught) => { if (active) setResult({ key, services: [], message: caught instanceof Error ? caught.message : "Could not load services." }); });
    return () => { active = false; };
  }, [vehicleType, key, initialServiceId, onChange]);
  const loading = result.key !== key;
  const services = loading ? [] : result.services;
  const message = loading ? "" : result.message;
  return <section className="booking-step">
    <div className="booking-step-heading"><span>01</span><div><h2>Choose a service</h2><p>{vehicleType ? `Services available for your ${vehicleType === "bike" ? "motorbike" : "car"}.` : "Pick the service you want to book."}</p></div></div>
    {loading ? <div className="picker-loading">Loading available services…</div> : <div className="choice-grid service-choice-grid">{services.map((service) => <button type="button" className={`choice-card service-choice ${value === String(service.id) ? "choice-selected" : ""}`} key={service.id} onClick={() => onChange(service)} aria-pressed={value === String(service.id)}><span className="service-choice-icon">✦</span><span className="service-choice-copy"><b>{service.name}</b><small>{service.duration_minutes ? `${service.duration_minutes} minutes` : service.description || "Vehicle service"} · {formatCurrency(service.price)}</small></span></button>)}</div>}
    {!loading && !services.length ? <div className="picker-loading">{message || "No services are available right now."}</div> : null}
    {error ? <p className="form-error" role="alert">{error}</p> : null}
  </section>;
}
