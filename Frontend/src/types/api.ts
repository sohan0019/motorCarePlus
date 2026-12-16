export type ApiEnvelope<T> = {
  success: boolean;
  message?: string;
  data: T;
  meta?: { page?: number; limit?: number; total?: number; [key: string]: unknown };
};

export type ApiErrorShape = {
  statusCode?: number;
  message?: string | string[];
  error?: string;
  description?: string;
};

export type ApiResult<T> = T | ApiEnvelope<T>;
