"use client";

import { useState, type FormEvent } from "react";
import { clientFetch } from "@/lib/api/client";
import { ApiError } from "@/lib/api/errors";
import { formatDate } from "@/lib/utils/format";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/ui/form-field";

export type ProfileData = {
  id: string;
  full_name: string;
  email: string;
  phone_number?: string | null;
  role?: string;
  created_at: string;
};

export function ProfileForm({ profile }: { profile: ProfileData }) {
  const [saved, setSaved] = useState(profile);
  const [name, setName] = useState(profile.full_name);
  const [email, setEmail] = useState(profile.email);
  const [phone, setPhone] = useState(profile.phone_number ?? "");
  const [editing, setEditing] = useState(false);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function beginEdit() {
    setName(saved.full_name);
    setEmail(saved.email);
    setPhone(saved.phone_number ?? "");
    setMessage("");
    setError("");
    setEditing(true);
  }

  function cancelEdit() {
    setName(saved.full_name);
    setEmail(saved.email);
    setPhone(saved.phone_number ?? "");
    setError("");
    setEditing(false);
  }

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setError("");
    const fullName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanPhone = phone.trim();

    if (fullName.length < 2) {
      setError("Please enter a name with at least 2 characters.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (cleanPhone && !/^[+]?[0-9\s().-]{7,20}$/.test(cleanPhone)) {
      setError("Please enter a valid phone number.");
      return;
    }

    setPending(true);
    try {
      const updated = await clientFetch<ProfileData>(
        `users/${encodeURIComponent(saved.id)}`,
        {
          method: "PUT",
          body: JSON.stringify({
            full_name: fullName,
            email: cleanEmail,
            phone_number: cleanPhone || undefined,
          }),
        },
      );
      setSaved(updated);
      setName(updated.full_name);
      setEmail(updated.email);
      setPhone(updated.phone_number ?? "");
      setEditing(false);
      setMessage("Your profile has been updated successfully.");
    } catch (caught) {
      setError(
        caught instanceof ApiError
          ? caught.message
          : "Could not save your profile. Please try again.",
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <div className="profile-summary">
        <span className="profile-avatar" aria-hidden="true">
          {saved.full_name.trim().charAt(0).toUpperCase() || "M"}
        </span>
        <div>
          <p className="eyebrow">MOTORCARE+ CUSTOMER</p>
          <h2>{saved.full_name}</h2>
          <p>{saved.email}</p>
        </div>
        <span className="profile-member-since">
          Member since {formatDate(saved.created_at)}
        </span>
      </div>

      <section className="profile-form-panel">
        <div className="profile-form-heading">
          <div>
            <p className="eyebrow">PERSONAL DETAILS</p>
            <h2>Profile information</h2>
            <span>Keep your account contact details up to date.</span>
          </div>
          {!editing && (
            <button type="button" className="profile-edit-button" onClick={beginEdit}>
              Edit profile
            </button>
          )}
        </div>

        {error && <p className="form-error" role="alert">{error}</p>}
        {message && <p className="profile-success" role="status">{message}</p>}

        {editing ? (
          <form onSubmit={saveProfile}>
            <div className="profile-form-grid">
              <FormField label="Full name" htmlFor="profile-name">
                <Input
                  id="profile-name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  autoComplete="name"
                  maxLength={100}
                  required
                />
              </FormField>
              <FormField label="Email address" htmlFor="profile-email">
                <Input
                  id="profile-email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  autoComplete="email"
                  required
                />
              </FormField>
              <FormField label="Phone number" htmlFor="profile-phone" hint="Optional">
                <Input
                  id="profile-phone"
                  type="tel"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  autoComplete="tel"
                  placeholder="01XXXXXXXXX"
                />
              </FormField>
              <FormField label="Account role" htmlFor="profile-role">
                <Input
                  id="profile-role"
                  value={saved.role === "ROLE_ADMIN" ? "Administrator" : "Customer"}
                  readOnly
                />
              </FormField>
            </div>
            <div className="profile-form-actions">
              <button
                type="button"
                className="button button-secondary profile-cancel-button"
                onClick={cancelEdit}
                disabled={pending}
              >
                Cancel
              </button>
              <Button type="submit" loading={pending}>Save changes</Button>
            </div>
          </form>
        ) : (
          <div className="profile-readonly-grid">
            <div className="profile-detail-item">
              <span>Full name</span><strong>{saved.full_name}</strong>
            </div>
            <div className="profile-detail-item">
              <span>Email address</span><strong>{saved.email}</strong>
            </div>
            <div className="profile-detail-item">
              <span>Phone number</span><strong>{saved.phone_number || "Not provided"}</strong>
            </div>
            <div className="profile-detail-item">
              <span>Account role</span>
              <strong>{saved.role === "ROLE_ADMIN" ? "Administrator" : "Customer"}</strong>
            </div>
          </div>
        )}
      </section>
    </>
  );
}
