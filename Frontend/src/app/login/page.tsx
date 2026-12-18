import { Suspense } from "react";
import Link from "next/link";
import { LoginForm } from "@/components/auth/login-form";

async function LoginContent({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  const query = await searchParams;
  const nextPath = Array.isArray(query.next) ? query.next[0] : query.next;
  return <LoginForm nextPath={nextPath} />;
}

export default function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  return <section className="auth-card">
    <Link className="auth-brand" href="/">MotorCare<span>+</span></Link>
    <Suspense fallback={<div className="login-loading" aria-label="Loading login form" />}>
      <LoginContent searchParams={searchParams} />
    </Suspense>
  </section>;
}
