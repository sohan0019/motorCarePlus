import { env } from "@/lib/env";
import { readAccessToken } from "@/lib/auth/cookies";
import { ApiError, getApiErrorMessage } from "@/lib/api/errors";
import type { ApiResult } from "@/types/api";
import { connection } from "next/server";

export async function serverFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  await connection();
  const token = await readAccessToken();
  const headers = new Headers(init.headers);
  if (token) headers.set("Authorization", `Bearer ${token}`);
  if (init.body && !(init.body instanceof FormData) && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");
  const response = await fetch(`${env.backendUrl}/${path.replace(/^\/+/, "")}`, { ...init, headers, cache: "no-store" });
  const payload: unknown = await response.json().catch(() => null);
  if (!response.ok) throw new ApiError(getApiErrorMessage(payload), response.status, payload);
  return unwrap<T>(payload as ApiResult<T>);
}

function unwrap<T>(payload: ApiResult<T>): T {
  if (payload && typeof payload === "object" && "success" in payload && "data" in payload) return payload.data;
  return payload as T;
}
