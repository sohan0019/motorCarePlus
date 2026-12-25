"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/ui/form-field";
import { validateRegistration } from "@/lib/validation/auth";

export function RegisterForm({ nextPath }: { nextPath?: string }) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const router = useRouter();
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setMessage("");
    const form = new FormData(event.currentTarget);
    const values = { full_name: String(form.get("full_name") ?? "").trim(), email: String(form.get("email") ?? "").trim(), phone_number: String(form.get("phone_number") ?? "").trim(), password: String(form.get("password") ?? ""), confirm_password: String(form.get("confirm_password") ?? "") };
    const fieldErrors = validateRegistration(values); setErrors(fieldErrors);
    if (Object.keys(fieldErrors).length) return;
    setPending(true);
    try {
      const registration = await fetch("/api/users", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ full_name: values.full_name, email: values.email, phone_number: values.phone_number || undefined, password: values.password }) });
      const created = await registration.json().catch(() => null);
      if (!registration.ok) throw new Error(typeof created?.message === "string" ? created.message : "Could not create your account.");
      const login = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: values.email, password: values.password }) });
      const signedIn = await login.json().catch(() => null);
      if (!login.ok) throw new Error(typeof signedIn?.message === "string" ? signedIn.message : "Your account is ready. Please sign in.");
      const destination = nextPath?.startsWith("/") && !nextPath.startsWith("//") ? nextPath : "/account";
      router.replace(destination); router.refresh();
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not create your account. Please try again."); }
    finally { setPending(false); }
  }
  return <form className="auth-form" onSubmit={submit} noValidate>
    {message ? <p className="form-error" role="alert">{message}</p> : null}
    <FormField label="Full name" htmlFor="register-name" error={errors.full_name}><Input id="register-name" name="full_name" autoComplete="name" required placeholder="Your name" /></FormField>
    <FormField label="Email address" htmlFor="register-email" error={errors.email}><Input id="register-email" name="email" type="email" autoComplete="email" required placeholder="you@example.com" /></FormField>
    <FormField label="Phone number" htmlFor="register-phone" hint="Optional"><Input id="register-phone" name="phone_number" type="tel" autoComplete="tel" placeholder="01XXXXXXXXX" /></FormField>
    <FormField label="Password" htmlFor="register-password" error={errors.password} hint="At least 6 characters, including a letter and a number."><Input id="register-password" name="password" type="password" autoComplete="new-password" required /></FormField>
    <FormField label="Confirm password" htmlFor="register-confirm" error={errors.confirm_password}><Input id="register-confirm" name="confirm_password" type="password" autoComplete="new-password" required /></FormField>
    <Button className="auth-submit" type="submit" loading={pending}>Create account</Button>
    <p className="auth-switch">Already registered? <Link href={nextPath ? `/login?next=${encodeURIComponent(nextPath)}` : "/login"}>Sign in</Link></p>
  </form>;
}
