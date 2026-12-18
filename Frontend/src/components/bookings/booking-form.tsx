"use client";

import { useCallback, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { clientFetch } from "@/lib/api/client";
import { ApiError } from "@/lib/api/errors";
import { validateBooking } from "@/lib/validation/booking";
import type { Booking, BookingCreateInput } from "@/types/booking";
import type { Vehicle } from "@/types/vehicle";
import { VehiclePicker } from "@/components/bookings/vehicle-picker";
import { ServicePicker, type BookingService } from "@/components/bookings/service-picker";
import { SlotPicker } from "@/components/bookings/slot-picker";
import { BookingSummary } from "@/components/bookings/booking-summary";
import { Button } from "@/components/ui/button";

export function BookingForm({ initialServiceId, initialDate }: { initialServiceId?: string; initialDate?: string }) {
  const [vehicle, setVehicle] = useState<Vehicle>();
  const [service, setService] = useState<BookingService>();
  const [date, setDate] = useState(initialDate ?? "");
  const [time, setTime] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const router = useRouter();
  const selectVehicle = useCallback((value?: Vehicle) => { setVehicle(value); setService((current) => !value || !current || current.vehicle_type === "both" || current.vehicle_type === value.type ? current : undefined); setTime(""); setErrors({}); }, []);
  const selectService = useCallback((value?: BookingService) => { setService(value); setTime(""); setErrors({}); }, []);
  const changeDate = useCallback((value: string) => { setDate(value); setTime(""); }, []);
  const changeTime = useCallback((value: string) => { setTime(value); setErrors((current) => ({ ...current, start_time: "" })); }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setMessage("");
    const values = { vehicle_id: vehicle?.id ?? "", service_id: service ? String(service.id) : "", booking_date: date, start_time: time };
    const fieldErrors = validateBooking(values); setErrors(fieldErrors);
    if (Object.keys(fieldErrors).length) return;
    if (!vehicle || !service) return;
    const body: BookingCreateInput = { service_id: service.id, vehicle_model: vehicle.model?.name ?? "", booking_date: date, start_time: time };
    setPending(true);
    try {
      const created = await clientFetch<Booking>("bookings", { method: "POST", body: JSON.stringify(body) });
      const id = created?.id;
      router.replace(id ? `/account/bookings?created=${encodeURIComponent(String(id))}` : "/account/bookings");
      router.refresh();
    } catch (caught) { setMessage(caught instanceof ApiError ? caught.message : "Could not create the booking. Please try again."); }
    finally { setPending(false); }
  }

  return <section className="container page-section booking-page">
    <div className="booking-page-heading"><p className="eyebrow">MOTORCARE+ APPOINTMENTS</p><h1 className="section-heading">Book a service</h1><p className="muted">Choose your vehicle, find a service, and reserve a time that works for you.</p></div>
    {message ? <p className="form-error booking-error" role="alert">{message}</p> : null}
    <form onSubmit={submit} className="booking-layout">
      <div className="booking-flow">
        <ServicePicker vehicleType={vehicle?.type} value={service ? String(service.id) : ""} initialServiceId={initialServiceId} onChange={selectService} error={errors.service_id} />
        <VehiclePicker value={vehicle?.id ?? ""} onChange={selectVehicle} error={errors.vehicle_id} />
        <SlotPicker serviceId={service ? String(service.id) : ""} date={date} vehicleType={vehicle?.type} value={time} onDateChange={changeDate} onChange={changeTime} errors={errors} />
        <div className="booking-submit-mobile"><Button type="submit" loading={pending}>Confirm booking</Button></div>
      </div>
      <div className="booking-aside"><BookingSummary vehicle={vehicle} service={service} date={date} time={time} /><Button className="booking-submit-desktop" type="submit" loading={pending}>Confirm booking</Button><p className="booking-help">Need help? <a href="mailto:support@motorcareplus.com">Contact our team</a></p></div>
    </form>
  </section>;
}
