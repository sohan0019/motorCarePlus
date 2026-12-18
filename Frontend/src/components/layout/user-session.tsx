import { readAccessToken } from "@/lib/auth/cookies";
import { decodeSession } from "@/lib/auth/session";
import { HeaderNavigation } from "@/components/layout/header-navigation";
import { connection } from "next/server";

export async function UserSession() {
  await connection();
  const session = decodeSession(await readAccessToken());
  return <HeaderNavigation signedIn={!!session} role={session?.role} />;
}
