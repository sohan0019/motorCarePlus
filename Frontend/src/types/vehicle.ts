export type VehicleType = "car" | "bike";
export type VehicleModel = { id: string; name: string; make_id?: string; make?: { id: string; name: string; vehicle_type?: VehicleType } };
export type VehicleMake = { id: string; name: string; vehicle_type: VehicleType; models: VehicleModel[] };
export type Vehicle = {
  id: string;
  type: VehicleType;
  year?: number | null;
  registration_number: string;
  model?: VehicleModel;
  model_id?: string;
  created_at?: string;
};
