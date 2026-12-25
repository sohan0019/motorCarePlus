"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/ui/form-field";
import { validateLogin } from "@/lib/validation/auth";

export function LoginForm({ nextPath }: { nextPath?: string }) {
  const [loginType, setLoginType] = useState<"user" | "admin">("user");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const router = useRouter();
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    const form = new FormData(event.currentTarget);
    const values = {
      email: String(form.get("email") ?? "").trim(),
      password: String(form.get("password") ?? ""),
    };
    const fieldErrors = validateLogin(values);
    setErrors(fieldErrors);
    if (Object.keys(fieldErrors).length) return;
    setPending(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok)
        throw new Error(
          typeof payload?.message === "string"
            ? payload.message
            : "Could not sign in. Check your details and try again.",
        );
      const destination =
        nextPath?.startsWith("/") && !nextPath.startsWith("//")
          ? nextPath
          : loginType === "admin"
            ? "/admin"
            : "/";
      router.replace(destination);
      router.refresh();
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Could not sign in. Please try again.",
      );
    } finally {
      setPending(false);
    }
  }
  return (
    <div className="login-panel">
      <div className="login-tabs" role="group" aria-label="Choose login type">
        <button
          type="button"
          className={loginType === "user" ? "active" : ""}
          aria-pressed={loginType === "user"}
          onClick={() => setLoginType("user")}
        >
          User login
        </button>
        <button
          type="button"
          className={loginType === "admin" ? "active" : ""}
          aria-pressed={loginType === "admin"}
          onClick={() => setLoginType("admin")}
        >
          Admin login
        </button>
      </div>
      <h1 className="login-title">Welcome back</h1>
      <p className="login-description">
        {loginType === "admin"
          ? "Log in to manage the MotorCare+ workspace."
          : "Log in to book services and manage your orders."}
      </p>
      <form className="auth-form" onSubmit={submit} noValidate>
        {message ? (
          <p className="form-error" role="alert">
            {message}
          </p>
        ) : null}
        <FormField
          label="Email address"
          htmlFor="login-email"
          error={errors.email}
        >
          <Input
            id="login-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="you@example.com"
          />
        </FormField>
        <FormField
          label="Password"
          htmlFor="login-password"
          error={errors.password}
        >
          <Input
            id="login-password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            placeholder="Your password"
          />
        </FormField>
        <Button
          className="auth-submit"
          variant="accent"
          type="submit"
          loading={pending}
        >
          Log in
        </Button>
      </form>
      <p className="login-admin-hint">
        {loginType === "admin"
          ? "Only accounts with the Administrator role can enter."
          : ""}
      </p>
      {loginType === "user" ? (
        <p className="auth-switch">
          New to MotorCare+? <Link href={nextPath ? `/register?next=${encodeURIComponent(nextPath)}` : "/register"}>Create an account</Link>
        </p>
      ) : null}
    </div>
  );
}
