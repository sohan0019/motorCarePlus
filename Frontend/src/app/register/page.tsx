import Link from "next/link";
import { RegisterForm } from "@/components/auth/register-form";

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  const query = await searchParams;
  const nextPath = Array.isArray(query.next) ? query.next[0] : query.next;
  return <section className="auth-card auth-card-wide">
    <Link className="auth-brand" href="/">MotorCare<span>+</span></Link>
    <p className="eyebrow">GET STARTED</p>
    <h1>Create your account</h1>
    <p className="muted">One account for your vehicles, bookings, and service history.</p>
    <RegisterForm nextPath={nextPath} />
  </section>;
}
