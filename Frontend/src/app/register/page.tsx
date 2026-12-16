import Link from "next/link";
import { RegisterForm } from "@/components/auth/register-form";

export default function RegisterPage() {
  return <section className="auth-card auth-card-wide">
    <Link className="auth-brand" href="/">MotorCare<span>+</span></Link>
    <p className="eyebrow">GET STARTED</p>
    <h1>Create your account</h1>
    <p className="muted">One account for your vehicles, bookings, and service history.</p>
    <RegisterForm />
  </section>;
}
