import type { ApiErrorShape } from "@/types/api";

export class ApiError extends Error {
  status: number;
  details?: unknown;

  constructor(message: string, status = 500, details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

export function getApiErrorMessage(payload: unknown, fallback = "Something went wrong. Please try again.") {
  if (typeof payload === "string" && payload) return payload;
  if (payload && typeof payload === "object") {
    const shape = payload as ApiErrorShape;
    const message = shape.message ?? shape.description ?? shape.error;
    if (Array.isArray(message)) return message.join(" ");
    if (typeof message === "string" && message) return message;
  }
  return fallback;
}
