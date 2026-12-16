"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function UserMenu({ signedIn }: { signedIn: boolean }) {
  const [signedOut, setSignedOut] = useState(false);
  const router = useRouter();
  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setSignedOut(true);
    router.push("/");
    router.refresh();
  }
  return <div className="user-menu">{signedIn && !signedOut ? <><Link className="header-account" href="/account/vehicles">My account</Link><button className="header-logout" onClick={logout} type="button">Sign out</button></> : <Link className="button button-secondary header-login" href="/login">Sign in</Link>}</div>;
}
