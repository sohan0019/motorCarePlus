import { formatCurrency, formatDate } from "@/lib/utils/format";
import type { Vehicle } from "@/types/vehicle";
import type { BookingService } from "@/components/bookings/service-picker";

export function BookingSummary({ vehicle, service, date, time }: { vehicle?: Vehicle; service?: BookingService; date: string; time: string }) {
  const vehicleName = vehicle ? `${vehicle.model?.make?.name ?? ""} ${vehicle.model?.name ?? "Vehicle"}`.trim() : "Select a vehicle";
  return <aside className="booking-summary card"><p className="eyebrow">YOUR BOOKING</p><h2>Summary</h2><div className="summary-row"><span>Vehicle</span><strong>{vehicleName}</strong></div><div className="summary-row"><span>Service</span><strong>{service?.name ?? "Select a service"}</strong></div><div className="summary-row"><span>Date</span><strong>{date ? formatDate(`${date}T00:00:00`) : "Choose a date"}</strong></div><div className="summary-row"><span>Time</span><strong>{time || "Choose a slot"}</strong></div><div className="summary-total"><span>Estimated total</span><strong>{service ? formatCurrency(service.price) : "—"}</strong></div><p className="summary-note">Final service details will be confirmed by the workshop.</p></aside>;
}
