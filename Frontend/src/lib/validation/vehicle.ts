import type { VehicleType } from "@/types/vehicle";

export type VehicleFormValues = { type: VehicleType; model: string; year: string; registration_number: string };

export function validateVehicle(values: VehicleFormValues) {
  const errors: Record<string, string> = {};
  if (values.type !== "car" && values.type !== "bike") errors.type = "Choose a vehicle type.";
  if (!values.model) errors.model = "Choose a model.";
  const year = values.year ? Number(values.year) : undefined;
  if (year !== undefined && (!Number.isInteger(year) || year < 1980 || year > new Date().getFullYear() + 1)) errors.year = "Enter a valid model year.";
  if (!values.registration_number.trim()) errors.registration_number = "Enter the registration number.";
  return errors;
}
