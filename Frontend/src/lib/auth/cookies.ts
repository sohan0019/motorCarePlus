import { cookies } from "next/headers";
import { env } from "@/lib/env";

const options = {
  httpOnly: true,
  secure: env.isProduction,
  sameSite: "lax" as const,
  path: "/",
};

export async function readAccessToken() {
  return (await cookies()).get(env.tokenCookie)?.value;
}

export async function storeTokens(accessToken: string, refreshToken?: string, maxAge = 60 * 60 * 24 * 7) {
  const jar = await cookies();
  jar.set(env.tokenCookie, accessToken, { ...options, maxAge });
  if (refreshToken) jar.set(env.refreshCookie, refreshToken, { ...options, maxAge: 60 * 60 * 24 * 30 });
}

export async function clearTokens() {
  const jar = await cookies();
  jar.set(env.tokenCookie, "", { ...options, maxAge: 0 });
  jar.set(env.refreshCookie, "", { ...options, maxAge: 0 });
}
