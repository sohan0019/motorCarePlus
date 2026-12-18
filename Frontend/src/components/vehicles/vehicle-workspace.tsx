"use client";

import { useState } from "react";
import { VehicleList } from "@/components/vehicles/vehicle-list";
import { VehicleForm } from "@/components/vehicles/vehicle-form";

export function VehicleWorkspace() {
  const [refreshVersion, setRefreshVersion] = useState(0);
  return <div className="vehicle-workspace">
    <VehicleList refreshVersion={refreshVersion} />
    <VehicleForm embedded onSaved={() => setRefreshVersion((version) => version + 1)} />
  </div>;
}
