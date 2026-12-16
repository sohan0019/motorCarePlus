"use client";

import { useState, type FormEvent } from "react";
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

export function VehicleForm() {
  const [type, setType] = useState<VehicleType>("car");
  const [makeId, setMakeId] = useState("");
  const [model, setModel] = useState("");
  const [year, setYear] = useState("");
  const [registration, setRegistration] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const router = useRouter();
  function changeType(value: VehicleType) { setType(value); setMakeId(""); setModel(""); }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setMessage("");
    const values = { type, model, year, registration_number: registration };
    const fieldErrors = validateVehicle(values); setErrors(fieldErrors);
    if (Object.keys(fieldErrors).length) return;
    setPending(true);
    try {
      await clientFetch<Vehicle>("vehicles", { method: "POST", body: JSON.stringify({ type, model, year: year ? Number(year) : undefined, registration_number: registration.trim().toUpperCase() }) });
      router.replace("/account/vehicles"); router.refresh();
    } catch (error) { setMessage(error instanceof ApiError ? error.message : "Could not save your vehicle. Please try again."); }
    finally { setPending(false); }
  }
  return <section className="container page-section vehicle-form-wrap">
    <Link className="back-link" href="/account/vehicles">← My vehicles</Link>
    <div className="page-title-row"><div><p className="eyebrow">YOUR GARAGE</p><h1 className="section-heading">Add a vehicle</h1><p className="muted">Save your vehicle so booking a service is faster next time.</p></div></div>
    <form className="card vehicle-form" onSubmit={submit}>
      {message ? <p className="form-error vehicle-form-wide" role="alert">{message}</p> : null}
      <MakeModelSelect type={type} makeId={makeId} model={model} onTypeChange={changeType} onMakeChange={(value) => { setMakeId(value); setModel(""); }} onModelChange={setModel} errors={errors} />
      <FormField label="Model year" htmlFor="vehicle-year" error={errors.year} hint="Optional"><Input id="vehicle-year" type="number" min="1980" max={new Date().getFullYear() + 1} value={year} onChange={(event) => setYear(event.target.value)} placeholder="e.g. 2022" /></FormField>
      <FormField label="Registration number" htmlFor="vehicle-registration" error={errors.registration_number}><Input id="vehicle-registration" value={registration} onChange={(event) => setRegistration(event.target.value)} required placeholder="DHAKA METRO-GA 00-0000" /></FormField>
      <div className="vehicle-form-actions vehicle-form-wide"><Button type="submit" loading={pending}>Save vehicle</Button><Link className="button button-secondary" href="/account/vehicles">Cancel</Link></div>
    </form>
  </section>;
}
