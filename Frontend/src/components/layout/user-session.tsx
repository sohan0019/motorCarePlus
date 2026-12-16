import { readAccessToken } from "@/lib/auth/cookies";
import { decodeSession } from "@/lib/auth/session";
import { UserMenu } from "@/components/layout/user-menu";

export async function UserSession() {
  const session = decodeSession(await readAccessToken());
  return <UserMenu signedIn={!!session} />;
}
