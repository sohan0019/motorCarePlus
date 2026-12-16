export type UserRole = "USER" | "ADMIN" | string;
export type Session = { userId?: string; name?: string; email?: string; role?: UserRole; expiresAt?: number };

function decodeBase64Url(value: string) {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(value.length / 4) * 4, "=");
  return atob(base64);
}

export function decodeSession(token?: string | null): Session | null {
  if (!token) return null;
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const claims = JSON.parse(decodeBase64Url(parts[1])) as Record<string, unknown>;
    if (typeof claims.exp === "number" && claims.exp * 1000 <= Date.now()) return null;
    return {
      userId: typeof claims.user_id === "string" ? claims.user_id : undefined,
      name: typeof claims.full_name === "string" ? claims.full_name : undefined,
      email: typeof claims.email === "string" ? claims.email : undefined,
      role: typeof claims.role === "string" ? claims.role : undefined,
      expiresAt: typeof claims.exp === "number" ? claims.exp * 1000 : undefined,
    };
  } catch {
    return null;
  }
}
