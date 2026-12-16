import { NextResponse } from "next/server";
import { clearTokens } from "@/lib/auth/cookies";

export async function POST() {
  await clearTokens();
  return NextResponse.json({ success: true, data: { signedOut: true } });
}
