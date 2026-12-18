"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function UserMenu({ signedIn, role }: { signedIn: boolean; role?: string }) {
  const [signedOut, setSignedOut] = useState(false);
  const router = useRouter();
  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setSignedOut(true);
    router.push("/");
    router.refresh();
  }
  const dashboard = role?.toUpperCase() === "ROLE_ADMIN" || role?.toUpperCase() === "ADMIN" ? "/admin" : "/account";
  return <div className="user-menu">{signedIn && !signedOut ? <><Link className="header-account" href={dashboard}>Dashboard</Link><button className="header-logout" onClick={logout} type="button">Log out</button></> : <><Link className="header-login" href="/login">Log in</Link><Link className="button button-accent header-signup" href="/register">Sign up</Link></>}</div>;
}
