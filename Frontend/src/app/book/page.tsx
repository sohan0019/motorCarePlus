import { Suspense } from "react";
import { BookingForm } from "@/components/bookings/booking-form";

type BookPageProps = {
  searchParams: Promise<{
    service_id?: string | string[];
    booking_date?: string | string[];
  }>;
};

export default function BookPage({ searchParams }: BookPageProps) {
  return (
    <Suspense fallback={<div role="status" aria-live="polite">Loading booking form...</div>}>
      <BookPageContent searchParams={searchParams} />
    </Suspense>
  );
}

async function BookPageContent({ searchParams }: BookPageProps) {
  const query = await searchParams;
  const serviceId = Array.isArray(query.service_id) ? query.service_id[0] : query.service_id;
  const date = Array.isArray(query.booking_date) ? query.booking_date[0] : query.booking_date;

  return <BookingForm initialServiceId={serviceId} initialDate={date} />;
}
