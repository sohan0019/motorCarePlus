"use client";

import { useState, type FormEvent } from "react";
import { clientFetch } from "@/lib/api/client";
import { ApiError } from "@/lib/api/errors";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/ui/form-field";

export type ProfileData = { id: string; full_name: string; email: string; phone_number?: string | null; role?: string; created_at: string };

export function ProfileForm({ profile }: { profile: ProfileData }) {
  const [name, setName] = useState(profile.full_name);
  const [email, setEmail] = useState(profile.email);
  const [phone, setPhone] = useState(profile.phone_number ?? "");
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setError("");
    if (!name.trim() || !email.trim()) {
      setError("Name and email are required.");
      return;
    }
    setPending(true);
    try {
      const updated = await clientFetch<ProfileData>(`users/${encodeURIComponent(profile.id)}`, {
        method: "PUT",
        body: JSON.stringify({ full_name: name.trim(), email: email.trim(), phone_number: phone.trim() || undefined }),
      });
      setName(updated.full_name);
      setEmail(updated.email);
      setPhone(updated.phone_number ?? "");
      setMessage("Your profile has been updated.");
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "Could not save your profile. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return <form className="profile-form-panel" onSubmit={save}>
    <div className="profile-form-heading"><div><p className="eyebrow">PERSONAL DETAILS</p><h2>Profile information</h2></div><span>Changes save to your account</span></div>
    {error ? <p className="form-error" role="alert">{error}</p> : null}
    {message ? <p className="profile-success" role="status">{message}</p> : null}
    <div className="profile-form-grid">
      <FormField label="Full name" htmlFor="profile-name"><Input id="profile-name" value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" required /></FormField>
      <FormField label="Email address" htmlFor="profile-email"><Input id="profile-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" required /></FormField>
      <FormField label="Phone number" htmlFor="profile-phone" hint="Optional"><Input id="profile-phone" type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} autoComplete="tel" placeholder="01XXXXXXXXX" /></FormField>
      <FormField label="Account role" htmlFor="profile-role"><Input id="profile-role" value={profile.role === "ROLE_ADMIN" ? "Administrator" : "Customer"} readOnly /></FormField>
    </div>
    <div className="profile-form-actions"><Button type="submit" loading={pending}>Save changes</Button></div>
  </form>;
}
