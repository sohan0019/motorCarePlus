import { BookingForm } from "@/components/bookings/booking-form";

export default async function BookPage({ searchParams }: { searchParams: Promise<{ service_id?: string | string[] }> }) {
  const query = await searchParams;
  const serviceId = Array.isArray(query.service_id) ? query.service_id[0] : query.service_id;
  return <BookingForm initialServiceId={serviceId} />;
}
