import { BookingForm } from "@/components/bookings/booking-form";

export default async function BookPage({ searchParams }: { searchParams: Promise<{ service_id?: string | string[]; booking_date?: string | string[] }> }) {
  const query = await searchParams;
  const serviceId = Array.isArray(query.service_id) ? query.service_id[0] : query.service_id;
  const date = Array.isArray(query.booking_date) ? query.booking_date[0] : query.booking_date;
  return <BookingForm initialServiceId={serviceId} initialDate={date} />;
}
