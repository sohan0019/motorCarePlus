"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { clientFetch } from "@/lib/api/client";
import { ApiError } from "@/lib/api/errors";
import { validateVehicle } from "@/lib/validation/vehicle";
import type { Vehicle, VehicleType } from "@/types/vehicle";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { MakeModelSelect } from "@/components/vehicles/make-model-select";

export function VehicleForm({ embedded = false, onSaved }: { embedded?: boolean; onSaved?: () => void }) {
  const [type, setType] = useState<VehicleType>("car");
  const [makeId, setMakeId] = useState("");
  const [model, setModel] = useState("");
  const [year, setYear] = useState("");
  const [maxYear, setMaxYear] = useState<number>();
  const [registration, setRegistration] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const router = useRouter();
  useEffect(() => {
    const timer = window.setTimeout(() => setMaxYear(new Date().getFullYear() + 1), 0);
    return () => window.clearTimeout(timer);
  }, []);
  function changeType(value: VehicleType) { setType(value); setMakeId(""); setModel(""); }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setMessage("");
    const values = { type, model, year, registration_number: registration };
    const fieldErrors = validateVehicle(values); setErrors(fieldErrors);
    if (Object.keys(fieldErrors).length) return;
    setPending(true);
    try {
      await clientFetch<Vehicle>("vehicles", { method: "POST", body: JSON.stringify({ type, model, year: year ? Number(year) : undefined, registration_number: registration.trim().toUpperCase() }) });
      if (embedded) {
        setType("car"); setMakeId(""); setModel(""); setYear(""); setRegistration(""); setErrors({});
        onSaved?.();
      } else {
        router.replace("/account/vehicles"); router.refresh();
      }
    } catch (error) { setMessage(error instanceof ApiError ? error.message : "Could not save your vehicle. Please try again."); }
    finally { setPending(false); }
  }
  const form = <form className={`vehicle-form${embedded ? " vehicle-form-embedded" : " card"}`} onSubmit={submit}>
      {message ? <p className="form-error vehicle-form-wide" role="alert">{message}</p> : null}
      <MakeModelSelect type={type} makeId={makeId} model={model} onTypeChange={changeType} onMakeChange={(value) => { setMakeId(value); setModel(""); }} onModelChange={setModel} errors={errors} />
      <FormField label="Model year" htmlFor="vehicle-year" error={errors.year} hint="Optional"><Input id="vehicle-year" type="number" min="1980" max={maxYear} value={year} onChange={(event) => setYear(event.target.value)} placeholder="e.g. 2022" /></FormField>
      <FormField label="Registration number" htmlFor="vehicle-registration" error={errors.registration_number}><Input id="vehicle-registration" value={registration} onChange={(event) => setRegistration(event.target.value)} required placeholder="DHAKA METRO-GA 00-0000" /></FormField>
      <div className="vehicle-form-actions vehicle-form-wide"><Button type="submit" loading={pending}>Save vehicle</Button><Link className="button button-danger" href="/account/vehicles">Cancel</Link></div>
    </form>;
  if (embedded) return <aside className="vehicle-form-panel card"><h2>Add a vehicle</h2><p className="muted">Save your vehicle details for the next booking.</p>{form}</aside>;
  return <section className="container page-section vehicle-form-wrap">
    <Link className="back-link" href="/account/vehicles">← My vehicles</Link>
    <div className="page-title-row"><div><p className="eyebrow">YOUR GARAGE</p><h1 className="section-heading">Add a vehicle</h1><p className="muted">Save your vehicle so booking a service is faster next time.</p></div></div>
    {form}
  </section>;
}
