import { ApiError, getApiErrorMessage } from "@/lib/api/errors";
import type { ApiResult } from "@/types/api";

export async function clientFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const url = path.startsWith("/api/") ? path : `/api/${path.replace(/^\/+/, "")}`;
  const headers = new Headers(init.headers);
  if (init.body && !(init.body instanceof FormData) && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");
  const response = await fetch(url, { ...init, headers });
  const payload: unknown = await response.json().catch(() => null);
  if (!response.ok) throw new ApiError(getApiErrorMessage(payload), response.status, payload);
  if (payload && typeof payload === "object" && "success" in payload && "data" in payload) return (payload as { data: T }).data;
  return payload as T;
}
