import { connection } from "next/server";
import { Suspense } from "react";
import { serverFetch } from "@/lib/api/server";
import { readAccessToken } from "@/lib/auth/cookies";
import { decodeSession } from "@/lib/auth/session";
import { formatDate } from "@/lib/utils/format";
import { ProfileForm, type ProfileData } from "@/components/account/profile-form";

async function ProfileDetails() {
  await connection();
  const session = decodeSession(await readAccessToken());
  let profile: ProfileData | null = null;
  let error = "";
  if (session?.userId) {
    try {
      profile = await serverFetch<ProfileData>(`users/${encodeURIComponent(session.userId)}`);
    } catch (caught) {
      error = caught instanceof Error ? caught.message : "Could not load your profile.";
    }
  }

  return <>
    {error || !profile ? <div className="dashboard-panel profile-error"><strong>Profile details are unavailable</strong><p>{error || "We couldn’t identify the signed-in account. Please sign in again."}</p></div> : <>
      <div className="profile-summary"><span className="profile-avatar" aria-hidden="true">{profile.full_name.trim().charAt(0).toUpperCase() || "M"}</span><div><p className="eyebrow">MOTORCARE+ CUSTOMER</p><h2>{profile.full_name}</h2><p>{profile.email}</p></div><span className="profile-member-since">Member since {formatDate(profile.created_at)}</span></div>
      <ProfileForm profile={profile} />
    </>}
  </>;
}

export default function AccountProfilePage() {
  return <section className="account-profile-page">
    <div className="page-title-row"><div><p className="eyebrow">YOUR ACCOUNT</p><h1 className="section-heading">Profile</h1><p className="muted">Keep your contact details up to date for bookings and orders.</p></div></div>
    <Suspense fallback={<div className="dashboard-panel" role="status">Loading your profile…</div>}>
      <ProfileDetails />
    </Suspense>
  </section>;
}
