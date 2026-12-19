"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { clientFetch } from "@/lib/api/client";
import { ApiError } from "@/lib/api/errors";

type Result<T> = { key: string | null; data: T | null; error: string };

/**
 * Loads `path` through the /api proxy. Pass `null` to skip the request.
 * Redirects to /login when the backend answers 401.
 */
export function useApi<T>(path: string | null) {
  const router = useRouter();
  const pathname = usePathname();
  const [version, setVersion] = useState(0);
  const [result, setResult] = useState<Result<T>>({ key: null, data: null, error: "" });
  const key = path === null ? null : `${path}#${version}`;

  useEffect(() => {
    if (path === null || key === null) return;
    let active = true;
    clientFetch<T>(path)
      .then((data) => {
        if (active) setResult({ key, data, error: "" });
      })
      .catch((caught) => {
        if (!active) return;
        if (caught instanceof ApiError && caught.status === 401) {
          router.replace(`/login?next=${encodeURIComponent(pathname)}`);
          return;
        }
        setResult((previous) => ({
          key,
          data: previous.data,
          error: caught instanceof Error ? caught.message : "Something went wrong. Please try again.",
        }));
      });
    return () => {
      active = false;
    };
  }, [path, key, router, pathname]);

  const reload = useCallback(() => setVersion((value) => value + 1), []);
  const setData = useCallback((data: T | null) => setResult((previous) => ({ ...previous, data })), []);
  const loading = key !== null && result.key !== key;

  return { data: result.data, error: result.key === key ? result.error : "", loading, reload, setData };
}
