import { NextRequest, NextResponse } from "next/server";
import { env } from "@/lib/env";
import { storeTokens } from "@/lib/auth/cookies";
import { getApiErrorMessage } from "@/lib/api/errors";

export async function POST(request: NextRequest) {
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ message: "Enter your email and password." }, { status: 400 }); }

  try {
    const response = await fetch(`${env.backendUrl}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
    });
    const payload = await response.json().catch(() => null);
    if (!response.ok) return NextResponse.json({ message: getApiErrorMessage(payload, "Unable to sign in.") }, { status: response.status });

    const tokens = payload as { access_token?: string; refresh_token?: string; expires_in?: number };
    if (!tokens?.access_token) return NextResponse.json({ message: "The server did not return a sign-in token." }, { status: 502 });
    await storeTokens(tokens.access_token, tokens.refresh_token, tokens.expires_in);
    return NextResponse.json({ success: true, data: { signedIn: true } });
  } catch {
    return NextResponse.json({ message: "Could not reach MotorCare+. Check that the backend is running." }, { status: 502 });
  }
}
