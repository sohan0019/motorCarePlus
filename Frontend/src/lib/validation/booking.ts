import type { BookingFormValues } from "@/types/booking";

export function validateBooking(values: BookingFormValues) {
  const errors: Record<string, string> = {};
  if (!values.vehicle_id) errors.vehicle_id = "Choose a vehicle.";
  if (!/^\d+$/.test(values.service_id) || Number(values.service_id) < 1) errors.service_id = "Choose a service.";
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date());
  if (!/^\d{4}-\d{2}-\d{2}$/.test(values.booking_date) || values.booking_date < today) errors.booking_date = "Choose today or a future date.";
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(values.start_time)) errors.start_time = "Choose an available time.";
  return errors;
}
