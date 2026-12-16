import Link from "next/link";
import { LoginForm } from "@/components/auth/login-form";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  const query = await searchParams;
  const nextPath = Array.isArray(query.next) ? query.next[0] : query.next;
  return <section className="auth-card">
    <Link className="auth-brand" href="/">MotorCare<span>+</span></Link>
    <p className="eyebrow">WELCOME BACK</p>
    <h1>Sign in to your account</h1>
    <p className="muted">Manage your vehicles and keep your service plans on track.</p>
    <LoginForm nextPath={nextPath} />
  </section>;
}
