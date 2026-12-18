"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { clientFetch } from "@/lib/api/client";
import type { HomeBrand, HomeCategory, HomeProduct, HomeService } from "@/types/home";

type Resource = "services" | "parts" | "decorations" | "partCategories" | "decorationCategories" | "brands";
type HomeData = {
  services: HomeService[];
  parts: HomeProduct[];
  decorations: HomeProduct[];
  partCategories: HomeCategory[];
  decorationCategories: HomeCategory[];
  brands: HomeBrand[];
  loading: Record<Resource, boolean>;
  errors: Partial<Record<Resource, string>>;
};

const emptyState: HomeData = {
  services: [], parts: [], decorations: [], partCategories: [], decorationCategories: [], brands: [],
  loading: { services: true, parts: true, decorations: true, partCategories: true, decorationCategories: true, brands: true },
  errors: {},
};

const HomeDataContext = createContext<HomeData>(emptyState);

function toList<T>(value: unknown): T[] {
  if (Array.isArray(value)) return value as T[];
  if (value && typeof value === "object") {
    const record = value as { data?: unknown; items?: unknown; results?: unknown };
    if (Array.isArray(record.data)) return record.data as T[];
    if (Array.isArray(record.items)) return record.items as T[];
    if (Array.isArray(record.results)) return record.results as T[];
  }
  return [];
}

const requests: { key: Resource; path: string }[] = [
  { key: "services", path: "services" },
  { key: "parts", path: "parts?limit=4&sort_by=created_at&sort_order=desc" },
  { key: "decorations", path: "decorations?limit=4&sort_by=created_at&sort_order=desc" },
  { key: "partCategories", path: "catalogue/categories?product_type=part" },
  { key: "decorationCategories", path: "catalogue/categories?product_type=decoration" },
  { key: "brands", path: "catalogue/brands" },
];

export function HomeDataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<HomeData>(emptyState);

  useEffect(() => {
    let active = true;
    Promise.all(requests.map(async ({ key, path }) => {
      try {
        const result = await clientFetch<unknown>(path);
        return { key, value: toList(result), error: undefined };
      } catch (error) {
        return { key, value: [], error: error instanceof Error ? error.message : "Could not load data." };
      }
    })).then((results) => {
      if (!active) return;
      const next: HomeData = { ...emptyState, loading: { ...emptyState.loading }, errors: {} };
      for (const result of results) {
        next[result.key] = result.value as never;
        next.loading[result.key] = false;
        if (result.error) next.errors[result.key] = result.error;
      }
      setData(next);
    });
    return () => { active = false; };
  }, []);

  return <HomeDataContext.Provider value={data}>{children}</HomeDataContext.Provider>;
}

export function useHomeData() {
  return useContext(HomeDataContext);
}
