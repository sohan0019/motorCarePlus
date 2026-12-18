"use client";

import { useEffect, useState } from "react";
import { clientFetch } from "@/lib/api/client";
import type { VehicleType } from "@/types/vehicle";

export function SlotPicker({ serviceId, date, vehicleType, value, onDateChange, onChange, errors = {} }: { serviceId: string; date: string; vehicleType?: VehicleType; value: string; onDateChange: (date: string) => void; onChange: (slot: string) => void; errors?: Record<string, string> }) {
  const [result, setResult] = useState<{ key: string; slots: string[]; message: string }>({ key: "", slots: [], message: "" });
  const [minDate, setMinDate] = useState("");
  const key = serviceId && date && vehicleType ? `${serviceId}:${date}:${vehicleType}` : "";
  useEffect(() => {
    if (!key || !vehicleType) return;
    let active = true;
    const query = new URLSearchParams({ service_id: serviceId, date, vehicle_type: vehicleType });
    clientFetch<string[]>(`bookings/slots?${query.toString()}`).then((items) => { if (active) setResult({ key, slots: Array.isArray(items) ? items : [], message: "" }); })
      .catch((caught) => { if (active) setResult({ key, slots: [], message: caught instanceof Error ? caught.message : "Could not load available times." }); });
    return () => { active = false; };
  }, [key, serviceId, date, vehicleType]);
  const loading = !!key && result.key !== key;
  const slots = result.key === key ? result.slots : [];
  const message = result.key === key ? result.message : "";
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setMinDate(new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date()));
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);
  return <section className="booking-step">
    <div className="booking-step-heading"><span>03</span><div><h2>Pick a date and time</h2><p>Choose a day first, then select an available slot.</p></div></div>
    <label className="field slot-date-field" htmlFor="booking-date">Preferred date<input className="input" id="booking-date" type="date" min={minDate || undefined} value={date} onChange={(event) => onDateChange(event.target.value)} disabled={!serviceId || !vehicleType} /></label>
    {errors.booking_date ? <p className="form-error" role="alert">{errors.booking_date}</p> : null}
    {date ? loading ? <div className="picker-loading">Checking available times…</div> : slots.length ? <div className="slot-grid" aria-label="Available appointment times">{slots.map((slot) => <button className={`slot-button ${slot === value ? "slot-selected" : ""}`} key={slot} type="button" onClick={() => onChange(slot)} aria-pressed={slot === value}>{slot}</button>)}</div> : <div className="picker-loading">{message || "No times are available on this date. Try another day."}</div> : null}
    {errors.start_time ? <p className="form-error" role="alert">{errors.start_time}</p> : null}
  </section>;
}
