"use client";

import { useEffect, useState } from "react";
import { clientFetch } from "@/lib/api/client";
import { formatCurrency } from "@/lib/utils/format";
import type { VehicleType } from "@/types/vehicle";

export type BookingService = { id: number; name: string; description?: string | null; price: string | number; duration_minutes: number; vehicle_type: string; category?: { name?: string } };

export function ServicePicker({ vehicleType, value, initialServiceId, onChange, error }: { vehicleType?: VehicleType; value: string; initialServiceId?: string; onChange: (service?: BookingService) => void; error?: string }) {
  const [services, setServices] = useState<BookingService[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  useEffect(() => {
    if (!vehicleType) { setServices([]); return; }
    let active = true;
    setLoading(true); setMessage("");
    clientFetch<BookingService[]>(`services?vehicle_type=${vehicleType}`).then((items) => {
      if (!active) return;
      const available = Array.isArray(items) ? items : [];
      setServices(available);
      const preselected = initialServiceId && available.find((item) => String(item.id) === initialServiceId);
      if (preselected) onChange(preselected);
    }).catch((caught) => { if (active) setMessage(caught instanceof Error ? caught.message : "Could not load services."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [vehicleType, initialServiceId, onChange]);
  return <section className="booking-step">
    <div className="booking-step-heading"><span>02</span><div><h2>Choose a service</h2><p>{vehicleType ? `Services available for your ${vehicleType === "bike" ? "motorbike" : "car"}.` : "Choose a vehicle first to see compatible services."}</p></div></div>
    {loading ? <div className="picker-loading">Loading available services…</div> : <div className="choice-grid service-choice-grid">{services.map((service) => <button type="button" className={`choice-card service-choice ${value === String(service.id) ? "choice-selected" : ""}`} key={service.id} onClick={() => onChange(service)} aria-pressed={value === String(service.id)} disabled={!vehicleType}><span className="service-choice-icon">✦</span><span className="service-choice-copy"><b>{service.name}</b><small>{service.description || `${service.duration_minutes} minute service`}</small></span><strong>{formatCurrency(service.price)}</strong></button>)}</div>}
    {!loading && !services.length ? <div className="picker-loading">{message || (vehicleType ? "No services are available for this vehicle right now." : "Select a vehicle above to continue.")}</div> : null}
    {error ? <p className="form-error" role="alert">{error}</p> : null}
  </section>;
}
