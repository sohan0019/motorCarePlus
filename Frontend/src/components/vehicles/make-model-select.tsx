"use client";

import { useEffect, useMemo, useState } from "react";
import { clientFetch } from "@/lib/api/client";
import { FormField } from "@/components/ui/form-field";
import type { VehicleMake, VehicleModel, VehicleType } from "@/types/vehicle";

export function MakeModelSelect({ type, makeId, model, onTypeChange, onMakeChange, onModelChange, errors = {} }: {
  type: VehicleType;
  makeId: string;
  model: string;
  onTypeChange: (value: VehicleType) => void;
  onMakeChange: (value: string) => void;
  onModelChange: (value: string) => void;
  errors?: Record<string, string>;
}) {
  const [result, setResult] = useState<{ type: VehicleType | ""; makes: VehicleMake[]; failed: boolean }>({ type: "", makes: [], failed: false });
  const loading = result.type !== type;
  const makes = loading ? [] : result.makes;
  const failed = !loading && result.failed;
  useEffect(() => {
    let cancelled = false;
    clientFetch<VehicleMake[]>(`vehicles/catalog/makes-with-models?type=${type}`)
      .then((items) => { if (!cancelled) setResult({ type, makes: Array.isArray(items) ? items : [], failed: false }); })
      .catch(() => { if (!cancelled) setResult({ type, makes: [], failed: true }); });
    return () => { cancelled = true; };
  }, [type]);
  const models = useMemo(() => (result.type === type ? result.makes : []).find((make) => make.id === makeId)?.models ?? [], [result, type, makeId]);
  return <>
    <FormField label="Vehicle type" htmlFor="vehicle-type" error={errors.type}><select id="vehicle-type" className="input" value={type} onChange={(event) => onTypeChange(event.target.value as VehicleType)}><option value="car">Car</option><option value="bike">Motorbike</option></select></FormField>
    <FormField label="Make" htmlFor="vehicle-make" error={errors.make}><select id="vehicle-make" className="input" value={makeId} onChange={(event) => onMakeChange(event.target.value)} disabled={loading || makes.length === 0}><option value="">{loading ? "Loading makes…" : "Select a make"}</option>{makes.map((make) => <option key={make.id} value={make.id}>{make.name}</option>)}</select>{failed ? <span className="field-hint">Couldn’t load makes. Check the backend and try again.</span> : null}</FormField>
    <FormField label="Model" htmlFor="vehicle-model" error={errors.model}><select id="vehicle-model" className="input" value={model} onChange={(event) => onModelChange(event.target.value)} disabled={!makeId || models.length === 0}><option value="">{!makeId ? "Choose a make first" : "Select a model"}</option>{models.map((item: VehicleModel) => <option key={item.id} value={item.name}>{item.name}</option>)}</select></FormField>
  </>;
}
