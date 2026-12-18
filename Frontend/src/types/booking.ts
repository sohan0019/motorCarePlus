import type { Vehicle } from "@/types/vehicle";

export type BookingStatus = "pending" | "confirmed" | "in_progress" | "completed" | "cancelled" | string;
export type BookingCreateInput = {
  service_id: number;
  vehicle_model: string;
  booking_date: string;
  start_time: string;
};
export type Booking = {
  id: number | string;
  service_id?: number;
  vehicle_id?: string;
  vehicle_type?: string;
  vehicle_model: string;
  booking_date: string;
  start_time: string;
  end_time?: string;
  created_at?: string;
  status?: BookingStatus;
  service?: { id?: number; name?: string; price?: number | string; duration_minutes?: number };
  vehicle?: Vehicle;
};
export type BookingFormValues = {
  vehicle_id: string;
  service_id: string;
  booking_date: string;
  start_time: string;
};
