"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ProductCard } from "@/components/products/product-card";
import { clientFetch } from "@/lib/api/client";
import { ApiError } from "@/lib/api/errors";
import {
  decorationVehicleMakes,
  getMockDecorationsPage,
  mockDecorationBrands,
  mockDecorationCategories,
} from "@/lib/mock/decorations";
import type { VehicleMake, VehicleModel, VehicleType } from "@/types/vehicle";
import type { CatalogueBrand, CatalogueCategory, CatalogueProduct, PaginatedProducts } from "@/types/product";

type VehicleFilter = "all" | VehicleType;
type SortOption = "newest" | "price-low" | "price-high" | "name";
type Filters = {
  q: string;
  vehicleType: VehicleFilter;
  fitsModelId: string;
  categoryId: string;
  brandId: string;
  minPrice: string;
  maxPrice: string;
};
type ProductResult = {
  requestKey: string;
  products: CatalogueProduct[];
  total: number;
  error: string;
  isDemo: boolean;
};

const PAGE_SIZE = 6;
const EMPTY_FILTERS: Filters = {
  q: "",
  vehicleType: "all",
  fitsModelId: "",
  categoryId: "",
  brandId: "",
  minPrice: "",
  maxPrice: "",
};
const SORT_VALUES: Record<SortOption, { sort_by: string; sort_order: "asc" | "desc" }> = {
  newest: { sort_by: "created_at", sort_order: "desc" },
  "price-low": { sort_by: "price", sort_order: "asc" },
  "price-high": { sort_by: "price", sort_order: "desc" },
  name: { sort_by: "name", sort_order: "asc" },
};

export function DecorationsCatalogue() {
  const searchParams = useSearchParams();
  const vehicleTypeFromUrl = searchParams.get("vehicle_type");
  const initialVehicleType: VehicleFilter = vehicleTypeFromUrl === "car" || vehicleTypeFromUrl === "bike" ? vehicleTypeFromUrl : "all";
  const [draftFilters, setDraftFilters] = useState<Filters>(() => ({ ...EMPTY_FILTERS, vehicleType: initialVehicleType }));
  const [activeFilters, setActiveFilters] = useState<Filters>(() => ({ ...EMPTY_FILTERS, vehicleType: initialVehicleType }));
  const [categories, setCategories] = useState<CatalogueCategory[]>([]);
  const [brands, setBrands] = useState<CatalogueBrand[]>([]);
  const [makes, setMakes] = useState<VehicleMake[]>([]);
  const [facetsLoading, setFacetsLoading] = useState(true);
  const [facetsError, setFacetsError] = useState("");
  const [facetsAreDemo, setFacetsAreDemo] = useState(false);
  const [productResult, setProductResult] = useState<ProductResult | null>(null);
  const [page, setPage] = useState(0);
  const [sort, setSort] = useState<SortOption>("newest");
  const [filterError, setFilterError] = useState("");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const vehicleType: VehicleFilter = vehicleTypeFromUrl === "car" || vehicleTypeFromUrl === "bike" ? vehicleTypeFromUrl : "all";
    setDraftFilters({ ...EMPTY_FILTERS, vehicleType });
    setActiveFilters({ ...EMPTY_FILTERS, vehicleType });
    setPage(0);
  }, [vehicleTypeFromUrl]);

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      clientFetch<CatalogueCategory[]>("catalogue/categories?product_type=decoration"),
      clientFetch<CatalogueBrand[]>("catalogue/brands"),
      clientFetch<VehicleMake[]>("vehicles/catalog/makes-with-models"),
    ]).then(([categoryResult, brandResult, makeResult]) => {
      if (!active) return;
      const allowDemoData = process.env.NODE_ENV === "development";
      let usedMockFacets = false;

      if (categoryResult.status === "fulfilled") {
        setCategories(Array.isArray(categoryResult.value) ? categoryResult.value : []);
      } else if (allowDemoData) {
        setCategories(mockDecorationCategories);
        usedMockFacets = true;
      }
      if (brandResult.status === "fulfilled") {
        setBrands(Array.isArray(brandResult.value) ? brandResult.value : []);
      } else if (allowDemoData) {
        setBrands(mockDecorationBrands);
        usedMockFacets = true;
      }
      if (makeResult.status === "fulfilled") {
        setMakes(Array.isArray(makeResult.value) ? makeResult.value : []);
      } else if (allowDemoData) {
        setMakes(decorationVehicleMakes);
        usedMockFacets = true;
      }

      setFacetsAreDemo(usedMockFacets);
      if (usedMockFacets) {
        setFacetsError("Demo filter options are active because the backend is unavailable.");
      } else if ([categoryResult, brandResult, makeResult].some((result) => result.status === "rejected")) {
        setFacetsError("Some filter options could not be loaded. You can still browse decorations.");
      }
    }).finally(() => {
      if (active) setFacetsLoading(false);
    });

    return () => { active = false; };
  }, []);

  const productPath = useMemo(() => {
    const params = new URLSearchParams({
      limit: String(PAGE_SIZE),
      offset: String(page * PAGE_SIZE),
      sort_by: SORT_VALUES[sort].sort_by,
      sort_order: SORT_VALUES[sort].sort_order,
    });
    if (activeFilters.q.trim()) params.set("q", activeFilters.q.trim());
    if (activeFilters.vehicleType !== "all") params.set("vehicle_type", activeFilters.vehicleType);
    if (activeFilters.fitsModelId) params.set("fits_model_id", activeFilters.fitsModelId);
    if (activeFilters.categoryId) params.set("category_id", activeFilters.categoryId);
    if (activeFilters.brandId) params.set("brand_id", activeFilters.brandId);
    if (activeFilters.minPrice.trim()) params.set("min_price", activeFilters.minPrice);
    if (activeFilters.maxPrice.trim()) params.set("max_price", activeFilters.maxPrice);
    return `decorations?${params.toString()}`;
  }, [activeFilters, page, sort]);

  const requestKey = `${productPath}::${reloadKey}`;
  const mockPage = useMemo(
    () => getMockDecorationsPage(activeFilters, page, PAGE_SIZE, sort),
    [activeFilters, page, sort],
  );

  useEffect(() => {
    const controller = new AbortController();
    clientFetch<PaginatedProducts>(productPath, { signal: controller.signal })
      .then((result) => {
        if (controller.signal.aborted) return;
        setProductResult({
          requestKey,
          products: Array.isArray(result?.data) ? result.data : [],
          total: Number(result?.total ?? 0),
          error: "",
          isDemo: false,
        });
      })
      .catch((caught: unknown) => {
        if (controller.signal.aborted) return;
        if (process.env.NODE_ENV === "development") {
          setProductResult({ requestKey, products: mockPage.data, total: mockPage.total, error: "", isDemo: true });
          return;
        }
        setProductResult({
          requestKey,
          products: [],
          total: 0,
          error: caught instanceof ApiError ? caught.message : "We couldn't load decorations. Check your connection and try again.",
          isDemo: false,
        });
      });
    return () => controller.abort();
  }, [productPath, requestKey, mockPage]);

  const loading = productResult?.requestKey !== requestKey;
  const products = loading ? [] : productResult?.products ?? [];
  const total = loading ? 0 : productResult?.total ?? 0;
  const error = loading ? "" : productResult?.error ?? "";
  const showDemoNotice = facetsAreDemo || (!loading && productResult?.isDemo === true);

  const availableModels = useMemo(() => makes
    .filter((make) => draftFilters.vehicleType === "all" || make.vehicle_type === draftFilters.vehicleType)
    .flatMap((make) => (make.models ?? []).map((model) => ({ ...model, makeName: make.name, vehicleType: make.vehicle_type }))),
  [draftFilters.vehicleType, makes]);

  const activeFilterChips = useMemo(() => {
    const chips: { key: keyof Filters; label: string }[] = [];
    if (activeFilters.q.trim()) chips.push({ key: "q", label: `Search: ${activeFilters.q.trim()}` });
    if (activeFilters.vehicleType !== "all") chips.push({ key: "vehicleType", label: activeFilters.vehicleType === "car" ? "Vehicle: Car" : "Vehicle: Bike" });
    if (activeFilters.fitsModelId) {
      const model = makes.flatMap((make) => (make.models ?? []).map((item) => ({ ...item, makeName: make.name })))
        .find((item) => String(item.id) === activeFilters.fitsModelId);
      chips.push({ key: "fitsModelId", label: model ? `Model: ${model.makeName} ${model.name}` : "Vehicle model selected" });
    }
    if (activeFilters.categoryId) {
      const category = categories.find((item) => String(item.id) === activeFilters.categoryId);
      chips.push({ key: "categoryId", label: `Category: ${category?.name ?? "Selected"}` });
    }
    if (activeFilters.brandId) {
      const brand = brands.find((item) => String(item.id) === activeFilters.brandId);
      chips.push({ key: "brandId", label: `Brand: ${brand?.name ?? "Selected"}` });
    }
    if (activeFilters.minPrice.trim()) chips.push({ key: "minPrice", label: `Min: ৳${activeFilters.minPrice}` });
    if (activeFilters.maxPrice.trim()) chips.push({ key: "maxPrice", label: `Max: ৳${activeFilters.maxPrice}` });
    return chips;
  }, [activeFilters, brands, categories, makes]);

  function updateDraft<K extends keyof Filters>(key: K, value: Filters[K]) {
    setDraftFilters((current) => ({ ...current, [key]: value }));
  }

  function applyFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const minimum = draftFilters.minPrice.trim() ? Number(draftFilters.minPrice) : undefined;
    const maximum = draftFilters.maxPrice.trim() ? Number(draftFilters.maxPrice) : undefined;
    if ((minimum !== undefined && (!Number.isFinite(minimum) || minimum < 0)) || (maximum !== undefined && (!Number.isFinite(maximum) || maximum < 0))) {
      setFilterError("Enter valid prices greater than or equal to zero.");
      return;
    }
    if (minimum !== undefined && maximum !== undefined && minimum > maximum) {
      setFilterError("Minimum price cannot be greater than maximum price.");
      return;
    }
    setFilterError("");
    setActiveFilters({ ...draftFilters });
    setPage(0);
    setMobileFiltersOpen(false);
  }

  function clearFilters() {
    setDraftFilters(EMPTY_FILTERS);
    setActiveFilters(EMPTY_FILTERS);
    setFilterError("");
    setPage(0);
  }

  function chooseVehicleType(value: VehicleFilter) {
    setDraftFilters((current) => ({ ...current, vehicleType: value, fitsModelId: "" }));
  }

  function chooseQuickCategory(categoryId: string) {
    const nextCategoryId = activeFilters.categoryId === categoryId ? "" : categoryId;
    setActiveFilters((current) => ({ ...current, categoryId: nextCategoryId }));
    setDraftFilters((current) => ({ ...current, categoryId: nextCategoryId }));
    setPage(0);
    setMobileFiltersOpen(false);
  }

  function removeActiveFilter(key: keyof Filters) {
    const nextFilters = { ...activeFilters };
    switch (key) {
      case "q": nextFilters.q = ""; break;
      case "vehicleType": nextFilters.vehicleType = "all"; nextFilters.fitsModelId = ""; break;
      case "fitsModelId": nextFilters.fitsModelId = ""; break;
      case "categoryId": nextFilters.categoryId = ""; break;
      case "brandId": nextFilters.brandId = ""; break;
      case "minPrice": nextFilters.minPrice = ""; break;
      case "maxPrice": nextFilters.maxPrice = ""; break;
    }
    setActiveFilters(nextFilters);
    setDraftFilters(nextFilters);
    setPage(0);
  }

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const startPage = Math.min(Math.max(0, page - 2), Math.max(0, totalPages - 5));
  const visiblePages = Array.from({ length: Math.min(5, totalPages) }, (_, index) => startPage + index);
  const firstResult = total === 0 ? 0 : page * PAGE_SIZE + 1;
  const lastResult = Math.min(total, (page + 1) * PAGE_SIZE);

  return (
    <>
      <section className="parts-hero">
        <div className="container parts-hero-inner">
          <p className="parts-breadcrumb"><Link href="/">Home</Link><span aria-hidden="true">›</span>Decorations</p>
          <h1>Car & Bike Decorations</h1>
          <p>Make every ride feel like yours with practical accessories and personal styling.</p>
        </div>
      </section>

      <section className="parts-catalogue-section">
        <div className="container parts-catalogue-layout">
          <aside className="parts-filters" aria-label="Filter decorations">
            <div className="parts-filter-heading-row">
              <h2>Filters</h2>
              <button
                className="parts-filter-toggle"
                type="button"
                aria-expanded={mobileFiltersOpen}
                onClick={() => setMobileFiltersOpen((open) => !open)}
              >
                {mobileFiltersOpen ? "Hide filters" : `Show filters${activeFilterChips.length ? ` (${activeFilterChips.length})` : ""}`}
                <span aria-hidden="true">{mobileFiltersOpen ? "−" : "+"}</span>
              </button>
            </div>

            <form className={`parts-filter-content ${mobileFiltersOpen ? "is-open" : ""}`} onSubmit={applyFilters}>
              <label className="parts-filter-field">
                <span>Search decorations</span>
                <input className="parts-filter-control" type="search" placeholder="Search by name" value={draftFilters.q} onChange={(event) => updateDraft("q", event.target.value)} />
              </label>

              <fieldset className="parts-vehicle-fieldset">
                <legend>Vehicle type</legend>
                <label><input type="radio" name="decoration-vehicle-type" checked={draftFilters.vehicleType === "all"} onChange={() => chooseVehicleType("all")} /> Any vehicle</label>
                <label><input type="radio" name="decoration-vehicle-type" checked={draftFilters.vehicleType === "car"} onChange={() => chooseVehicleType("car")} /> Car</label>
                <label><input type="radio" name="decoration-vehicle-type" checked={draftFilters.vehicleType === "bike"} onChange={() => chooseVehicleType("bike")} /> Bike</label>
              </fieldset>

              <label className="parts-filter-field">
                <span>Fits my vehicle</span>
                <select className="parts-filter-control" value={draftFilters.fitsModelId} onChange={(event) => updateDraft("fitsModelId", event.target.value)} disabled={facetsLoading || availableModels.length === 0}>
                  <option value="">Any model</option>
                  {availableModels.map((model: VehicleModel & { makeName: string; vehicleType: VehicleType }) => (
                    <option key={model.id} value={model.id}>{model.makeName} {model.name}</option>
                  ))}
                </select>
              </label>

              <label className="parts-filter-field">
                <span>Category</span>
                <select className="parts-filter-control" value={draftFilters.categoryId} onChange={(event) => updateDraft("categoryId", event.target.value)} disabled={facetsLoading}>
                  <option value="">All categories</option>
                  {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
                </select>
              </label>

              <label className="parts-filter-field">
                <span>Brand</span>
                <select className="parts-filter-control" value={draftFilters.brandId} onChange={(event) => updateDraft("brandId", event.target.value)} disabled={facetsLoading}>
                  <option value="">All brands</option>
                  {brands.map((brand) => <option key={brand.id} value={brand.id}>{brand.name}</option>)}
                </select>
              </label>

              <div className="parts-filter-field">
                <span>Price range</span>
                <div className="parts-price-inputs">
                  <input className="parts-filter-control" type="number" min="0" step="0.01" inputMode="decimal" aria-label="Minimum decoration price" placeholder="Min" value={draftFilters.minPrice} onChange={(event) => updateDraft("minPrice", event.target.value)} />
                  <input className="parts-filter-control" type="number" min="0" step="0.01" inputMode="decimal" aria-label="Maximum decoration price" placeholder="Max" value={draftFilters.maxPrice} onChange={(event) => updateDraft("maxPrice", event.target.value)} />
                </div>
              </div>

              {filterError ? <p className="parts-filter-error" role="alert">{filterError}</p> : null}
              {facetsError ? <p className="parts-filter-note" role="status">{facetsError}</p> : null}
              <button className="button button-accent parts-apply-button" type="submit">Apply filters</button>
              <button className="parts-clear-button" type="button" onClick={clearFilters}>Clear all filters</button>
            </form>
          </aside>

          <div className="parts-results">
            {showDemoNotice ? (
              <div className="parts-demo-notice" role="status">
                <strong>Demo catalogue</strong>
                <span>Sample decorations are shown for frontend development. Live inventory will appear when the backend is connected.</span>
              </div>
            ) : null}

            {categories.length > 0 ? (
              <div className="decoration-category-shortcuts" aria-label="Browse decoration categories">
                <button
                  className={!activeFilters.categoryId ? "is-active" : ""}
                  type="button"
                  aria-pressed={!activeFilters.categoryId}
                  onClick={() => chooseQuickCategory("")}
                >All decorations</button>
                {categories.slice(0, 6).map((category) => {
                  const categoryId = String(category.id);
                  const selected = activeFilters.categoryId === categoryId;
                  return (
                    <button
                      className={selected ? "is-active" : ""}
                      type="button"
                      key={category.id}
                      aria-pressed={selected}
                      onClick={() => chooseQuickCategory(categoryId)}
                    >
                      {category.name}
                    </button>
                  );
                })}
              </div>
            ) : null}

            {activeFilterChips.length > 0 ? (
              <div className="decoration-active-filters" aria-label="Active decoration filters">
                <span className="decoration-active-filters-title">Active filters</span>
                <div className="decoration-active-filter-list">
                  {activeFilterChips.map((chip) => (
                    <button type="button" key={chip.key} onClick={() => removeActiveFilter(chip.key)} aria-label={`Remove ${chip.label} filter`}>
                      {chip.label}<span aria-hidden="true">×</span>
                    </button>
                  ))}
                </div>
                <button className="decoration-clear-active" type="button" onClick={clearFilters}>Clear all</button>
              </div>
            ) : null}

            <div className="parts-results-toolbar">
              <p className="parts-results-count" aria-live="polite">
                {loading ? "Loading decorations…" : `Showing ${firstResult}–${lastResult} of ${total}`}
              </p>
              <label className="parts-sort-control">
                <span className="sr-only">Sort decorations</span>
                <select value={sort} onChange={(event) => { setSort(event.target.value as SortOption); setPage(0); }}>
                  <option value="newest">Newest first</option>
                  <option value="price-low">Price: low to high</option>
                  <option value="price-high">Price: high to low</option>
                  <option value="name">Name: A to Z</option>
                </select>
              </label>
            </div>

            {loading ? (
              <div className="parts-product-grid" aria-label="Loading decorations" aria-busy="true">
                {Array.from({ length: PAGE_SIZE }, (_, index) => <div className="parts-product-skeleton" key={index}><div /><span /><span /></div>)}
              </div>
            ) : error ? (
              <div className="parts-state-card" role="alert">
                <h2>We couldn&apos;t load decorations</h2>
                <p>{error}</p>
                <button className="button button-accent" type="button" onClick={() => setReloadKey((value) => value + 1)}>Try again</button>
              </div>
            ) : products.length > 0 ? (
              <div className="parts-product-grid">
                {products.map((product) => <ProductCard key={product.id} product={product} demoMode={productResult?.isDemo ?? false} />)}
              </div>
            ) : (
              <div className="parts-state-card">
                <span className="parts-empty-icon" aria-hidden="true">⌕</span>
                <h2>No decorations found</h2>
                <p>Try changing your search or filters to find matching decorations.</p>
                <button className="button button-accent" type="button" onClick={clearFilters}>Clear filters</button>
              </div>
            )}

            {!loading && !error && totalPages > 1 ? (
              <nav className="parts-pagination" aria-label="Decoration pages">
                <button type="button" onClick={() => setPage((current) => Math.max(0, current - 1))} disabled={page === 0}>Previous</button>
                {visiblePages.map((pageNumber) => (
                  <button
                    type="button"
                    key={pageNumber}
                    className={pageNumber === page ? "is-current" : ""}
                    aria-current={pageNumber === page ? "page" : undefined}
                    aria-label={`Page ${pageNumber + 1}`}
                    onClick={() => setPage(pageNumber)}
                  >
                    {pageNumber + 1}
                  </button>
                ))}
                <button type="button" onClick={() => setPage((current) => Math.min(totalPages - 1, current + 1))} disabled={page >= totalPages - 1}>Next</button>
              </nav>
            ) : null}
          </div>
        </div>
      </section>
    </>
  );
}
