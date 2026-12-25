"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useHomeData } from "@/components/home/home-data-provider";
import type { VehicleType } from "@/types/vehicle";

export function QuickBooking() {
  const [type, setType] = useState<VehicleType>("car");
  const [service, setService] = useState("");
  const [date, setDate] = useState("");
  const [today, setToday] = useState("");
  const router = useRouter();
  const { services, loading, errors } = useHomeData();
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setToday(new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date()));
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);
  const available = services.filter((item) => item.vehicle_type === type || item.vehicle_type === "both");
  function continueToBooking(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = new URLSearchParams({ vehicle_type: type, service_id: service, booking_date: date });
    router.push(`/book?${query.toString()}`);
  }
  return <form className="quick-booking card" onSubmit={continueToBooking}>
    <div className="quick-booking-title"><div><h2>Quick booking</h2><p className="muted">Check free times in a few clicks.</p></div><span className="quick-booking-badge"><i aria-hidden="true" />FREE SLOT CHECK</span></div>
    <div className="vehicle-toggle" role="group" aria-label="Choose a vehicle type"><button type="button" className={type === "car" ? "active" : ""} aria-pressed={type === "car"} onClick={() => { setType("car"); setService(""); }}>Car</button><button type="button" className={type === "bike" ? "active" : ""} aria-pressed={type === "bike"} onClick={() => { setType("bike"); setService(""); }}>Bike</button></div>
    <label className="field" htmlFor="quick-service"><select className="input" id="quick-service" value={service} onChange={(event) => setService(event.target.value)} required disabled={loading.services || !!errors.services}><option value="">{loading.services ? "Loading services…" : errors.services ? "Services unavailable" : "Choose a service"}</option>{available.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
    <label className="field" htmlFor="quick-date"><input className="input" id="quick-date" type="date" min={today || undefined} value={date} onChange={(event) => setDate(event.target.value)} required /></label>
    <button className="button button-accent quick-submit" type="submit" disabled={!service || !date}>Check free slots</button>
    <p className="quick-booking-hint">You log in to confirm the booking.</p>
  </form>;
}
