
"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { clientFetch } from "@/lib/api/client";
import { ApiError } from "@/lib/api/errors";
import { formatTk } from "@/lib/utils/format";
import type { CatalogueProduct, ProductType } from "@/types/product";

type ProductRow = CatalogueProduct & {
  is_active?: boolean;
};

type ProductResponse = {
  data: ProductRow[];
  total: number;
};

type ProductDraft = {
  name: string;
  description: string;
  product_type: ProductType;
  vehicle_type: "car" | "bike" | "both";
  category_name: string;
  brand_name: string;
  price: string;
  market_price: string;
  stock: string;
  image_url: string;
};

const emptyDraft: ProductDraft = {
  name: "",
  description: "",
  product_type: "part",
  vehicle_type: "car",
  category_name: "",
  brand_name: "",
  price: "",
  market_price: "",
  stock: "0",
  image_url: "",
};
const PAGE_SIZE = 10;
function visiblePageNumbers(current: number, total: number) {
  const start = Math.max(1, Math.min(current - 2, total - 4));
  return Array.from({ length: Math.min(total, 5) }, (_, index) => start + index);
}

export function AdminProductsWorkspace() {
  const router = useRouter();
  const pathname = usePathname();
  const isCreatePage = pathname.endsWith("/new");

  const [products, setProducts] = useState<ProductRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [draft, setDraft] = useState<ProductDraft>(emptyDraft);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  // Fetch products asynchronously when the page opens
  // or when a refresh is requested.
  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(() => {
      const params = new URLSearchParams({
        limit: String(PAGE_SIZE),
        offset: String((page - 1) * PAGE_SIZE),
        include_inactive: "true",
      });
      if (query.trim()) params.set("q", query.trim());
      setLoading(true);
      clientFetch<ProductResponse>(`products?${params.toString()}`)
      .then((result) => {
        if (active) {
          setProducts(result.data ?? []);
          setTotal(result.total ?? 0);
          setPage((current) => Math.min(current, Math.max(1, Math.ceil((result.total ?? 0) / PAGE_SIZE))));
        }
      })
      .catch((caught: unknown) => {
        if (!active) return;

        if (caught instanceof ApiError && caught.status === 401) {
          router.replace("/login?next=%2Fadmin%2Fproducts");
          return;
        }

        setError(
          caught instanceof Error
            ? caught.message
            : "Could not load products.",
        );
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });
    }, 250);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [page, query, router, reloadKey]);

  function refreshProducts() {
    setError("");
    setLoading(true);
    setReloadKey((current) => current + 1);
  }

  function updateDraft<K extends keyof ProductDraft>(
    key: K,
    value: ProductDraft[K],
  ) {
    setDraft((current) => ({
      ...current,
      [key]: value,
    }));
  }

  function editProduct(product: ProductRow) {
    setEditingId(product.id);

    setDraft({
      name: product.name,
      description: product.description ?? "",
      product_type: product.product_type,
      vehicle_type: product.vehicle_type,
      category_name: product.category?.name ?? "",
      brand_name: product.brand?.name ?? "",
      price: String(product.price),
      market_price:
        product.market_price == null
          ? ""
          : String(product.market_price),
      stock: String(product.stock),
      image_url: product.image_url ?? "",
    });

  }

  function resetForm() {
    setDraft(emptyDraft);
    setEditingId(null);
  }

  async function saveProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (
      !draft.name.trim() ||
      !draft.category_name.trim() ||
      !draft.brand_name.trim()
    ) {
      setError("Product name, category and brand are required.");
      return;
    }

    const price = Number(draft.price);
    const stock = Number(draft.stock);
    const marketPrice = draft.market_price.trim()
      ? Number(draft.market_price)
      : undefined;

    if (
      !Number.isFinite(price) ||
      price < 0 ||
      !Number.isInteger(stock) ||
      stock < 0
    ) {
      setError(
        "Enter a valid price and a whole-number stock value of zero or more.",
      );
      return;
    }

    if (
      marketPrice !== undefined &&
      (!Number.isFinite(marketPrice) || marketPrice < 0)
    ) {
      setError("Enter a valid market price.");
      return;
    }

    const body = {
      name: draft.name.trim(),
      description: draft.description.trim(),
      product_type: draft.product_type,
      vehicle_type: draft.vehicle_type,
      category_name: draft.category_name.trim(),
      brand_name: draft.brand_name.trim(),
      price,
      market_price: marketPrice,
      stock,
      image_url: draft.image_url.trim() || undefined,
    };

    setSaving(true);

    try {
      if (editingId === null) {
        await clientFetch("products", {
          method: "POST",
          body: JSON.stringify(body),
        });
      } else {
        await clientFetch(`products/${editingId}`, {
          method: "PATCH",
          body: JSON.stringify(body),
        });
      }

      resetForm();
      if (editingId === null && isCreatePage) {
        router.push("/admin/products");
        return;
      }
      setLoading(true);
      setReloadKey((current) => current + 1);
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Could not save product.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function deactivateProduct(id: number) {
    const confirmed = window.confirm(
      "Deactivate this product? It will no longer appear in the public catalogue.",
    );

    if (!confirmed) return;

    setError("");

    try {
      await clientFetch(`products/${id}`, {
        method: "DELETE",
      });

      setLoading(true);
      setReloadKey((current) => current + 1);
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Could not deactivate product.",
      );
    }
  }

  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const firstResult = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const lastResult = Math.min(page * PAGE_SIZE, total);
  const visiblePages = visiblePageNumbers(page, pageCount);

  return (
    <section className="admin-workspace">
      <header className="admin-workspace-heading">
        <div>
          <p className="eyebrow">ADMIN WORKSPACE</p>
          <h1>{isCreatePage ? "Add product" : "Products"}</h1>
          <p>{isCreatePage ? "Enter the product details to add it to your catalogue." : "Create, update and deactivate catalogue products."}</p>
        </div>
        {!isCreatePage && <div className="flex items-center gap-3"><span className="admin-workspace-count">{products.length} products</span><Link className="button button-accent" href="/admin/products/new">+ Add product</Link></div>}
      </header>

      {(isCreatePage || editingId !== null) && <div
        className={editingId !== null ? "fixed inset-0 z-50 flex items-center justify-center bg-[#0B1F33]/55 p-4" : "contents"}
        onClick={(event) => { if (editingId !== null && event.target === event.currentTarget) resetForm(); }}
      ><section
        className={`admin-panel admin-form-panel ${editingId !== null ? "max-h-[90vh] w-full max-w-[760px] overflow-y-auto shadow-2xl" : ""}`}
        id="admin-product-form"
        role={editingId !== null ? "dialog" : undefined}
        aria-modal={editingId !== null ? true : undefined}
        aria-label={editingId !== null ? `Edit product ${editingId}` : undefined}
      >
        <div className="admin-panel-heading">
          <div>
            <h2>
              {editingId === null
                ? "Add a product"
                : `Edit product #${editingId}`}
            </h2>
            <p>
              Product details are saved to the catalogue API.
            </p>
          </div>

          {editingId !== null && (
            <button
              className="button button-secondary !text-white"
              type="button"
              onClick={resetForm}
            >
              Cancel edit
            </button>
          )}
          {isCreatePage && <Link className="button button-secondary !text-white" href="/admin/products">Cancel</Link>}
        </div>

        <form className="admin-form-grid" onSubmit={saveProduct}>
          <label>
            <span>Product name</span>
            <input
              value={draft.name}
              onChange={(event) =>
                updateDraft("name", event.target.value)
              }
              required
              maxLength={200}
            />
          </label>

          <label>
            <span>Product type</span>
            <select
              value={draft.product_type}
              onChange={(event) =>
                updateDraft(
                  "product_type",
                  event.target.value as ProductType,
                )
              }
            >
              <option value="part">Spare part</option>
              <option value="decoration">Decoration</option>
            </select>
          </label>

          <label>
            <span>Vehicle type</span>
            <select
              value={draft.vehicle_type}
              onChange={(event) =>
                updateDraft(
                  "vehicle_type",
                  event.target.value as ProductDraft["vehicle_type"],
                )
              }
            >
              <option value="car">Car</option>
              <option value="bike">Bike</option>
              <option value="both">Both</option>
            </select>
          </label>

          <label>
            <span>Category name</span>
            <input
              value={draft.category_name}
              onChange={(event) =>
                updateDraft("category_name", event.target.value)
              }
              required
            />
          </label>

          <label>
            <span>Brand name</span>
            <input
              value={draft.brand_name}
              onChange={(event) =>
                updateDraft("brand_name", event.target.value)
              }
              required
            />
          </label>

          <label>
            <span>Price (৳)</span>
            <input
              type="number"
              min="0"
              step="0.01"
              value={draft.price}
              onChange={(event) =>
                updateDraft("price", event.target.value)
              }
              required
            />
          </label>

          <label>
            <span>Market price (৳)</span>
            <input
              type="number"
              min="0"
              step="0.01"
              value={draft.market_price}
              onChange={(event) =>
                updateDraft("market_price", event.target.value)
              }
            />
          </label>

          <label>
            <span>Stock quantity</span>
            <input
              type="number"
              min="0"
              step="1"
              value={draft.stock}
              onChange={(event) =>
                updateDraft("stock", event.target.value)
              }
              required
            />
          </label>

          <label className="admin-form-wide">
            <span>Image URL (optional)</span>
            <input
              type="url"
              value={draft.image_url}
              onChange={(event) =>
                updateDraft("image_url", event.target.value)
              }
              placeholder="https://..."
            />
          </label>

          <label className="admin-form-wide">
            <span>Description</span>
            <textarea
              rows={3}
              value={draft.description}
              onChange={(event) =>
                updateDraft("description", event.target.value)
              }
            />
          </label>

          <div className="admin-form-actions admin-form-wide">
            <button
              className="button button-accent"
              type="submit"
              disabled={saving}
            >
              {saving
                ? "Saving..."
                : editingId === null
                  ? "Create product"
                  : "Save product"}
            </button>
          </div>
        </form>
      </section></div>}

      {error && (
        <p className="admin-alert" role="alert">
          {error}
        </p>
      )}

      {!isCreatePage && <><div className="admin-toolbar">
        <label className="admin-search">
          <span>Search products</span>
          <input
            value={query}
            onChange={(event) => { setQuery(event.target.value); setPage(1); }}
            placeholder="Name, category or brand"
          />
        </label>

        <button
          className="button button-secondary !text-white"
          type="button"
          onClick={refreshProducts}
          disabled={loading}
        >
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {loading ? (
        <div className="admin-panel admin-empty">
          Loading products...
        </div>
      ) : products.length === 0 ? (
        <div className="admin-panel admin-empty">
          No products found.
        </div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Type</th>
                <th>Category / Brand</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {products.map((product) => (
                <tr key={product.id}>
                  <td>
                    <strong>{product.name}</strong>
                    <small>#{product.id}</small>
                  </td>

                  <td>{product.product_type}</td>

                  <td>
                    {product.category?.name ?? "—"}
                    <small>{product.brand?.name ?? "—"}</small>
                  </td>

                  <td>{formatTk(product.price)}</td>

                  <td>{product.stock}</td>

                  <td>
                    <span
                      className={`admin-status ${
                        product.is_active === false
                          ? "status-cancelled"
                          : "status-completed"
                      }`}
                    >
                      {product.is_active === false
                        ? "Inactive"
                        : "Active"}
                    </span>
                  </td>

                  <td>
                    <div className="admin-row-actions">
                      <button
                        type="button"
                        onClick={() => editProduct(product)}
                      >
                        Edit
                      </button>

                      {product.is_active !== false && (
                        <button
                          type="button"
                          className="danger"
                          onClick={() =>
                            void deactivateProduct(product.id)
                          }
                        >
                          Deactivate
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {!loading && total > PAGE_SIZE && <nav className="admin-pagination" aria-label="Product pages">
        <p className="admin-pagination-range">Showing {firstResult}–{lastResult} of {total} products</p>
        <div className="admin-pagination-controls">
        <button type="button" className="admin-page-pill admin-page-direction" onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={page === 1}>Previous</button>
        {visiblePages.map((pageNumber) => <button key={pageNumber} type="button" className={`admin-page-pill ${pageNumber === page ? "is-current" : ""}`} aria-label={`Page ${pageNumber}`} aria-current={pageNumber === page ? "page" : undefined} onClick={() => setPage(pageNumber)}>{pageNumber}</button>)}
        <button type="button" className="admin-page-pill admin-page-direction" onClick={() => setPage((current) => Math.min(pageCount, current + 1))} disabled={page >= pageCount}>Next</button>
        </div>
      </nav>}
      </>}

      {!isCreatePage && total <= PAGE_SIZE && <p className="admin-result-count">Showing {firstResult}–{lastResult} of {total} products.</p>}
    </section>
  );
}
