"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { clientFetch } from "@/lib/api/client";
import { ApiError } from "@/lib/api/errors";
import type { CatalogueBrand, CatalogueCategory, ProductType } from "@/types/product";

type MakeModel = { id: string; name: string };
type VehicleMakeRow = {
  id: string;
  name: string;
  vehicle_type: "car" | "bike";
  models?: MakeModel[];
};
type Tab = "categories" | "brands" | "vehicles";
type CatalogueData = {
  categories: CatalogueCategory[];
  brands: CatalogueBrand[];
  makes: VehicleMakeRow[];
};

export function AdminCatalogueWorkspace() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("categories");
  const [categories, setCategories] = useState<CatalogueCategory[]>([]);
  const [brands, setBrands] = useState<CatalogueBrand[]>([]);
  const [makes, setMakes] = useState<VehicleMakeRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [categoryName, setCategoryName] = useState("");
  const [categoryType, setCategoryType] = useState<ProductType>("part");
  const [editingCategory, setEditingCategory] = useState<number | null>(null);
  const [brandName, setBrandName] = useState("");
  const [brandLogo, setBrandLogo] = useState("");
  const [editingBrand, setEditingBrand] = useState<number | null>(null);
  const [makeName, setMakeName] = useState("");
  const [makeType, setMakeType] = useState<"car" | "bike">("car");
  const [makeModels, setMakeModels] = useState("");
  const [modelMakeId, setModelMakeId] = useState("");
  const [modelName, setModelName] = useState("");
  const [saving, setSaving] = useState(false);

  // Fetch data inside promise callbacks so state updates happen asynchronously,
  // following the React 19 lint rules used by this project.
  useEffect(() => {
    let active = true;

    Promise.all([
      clientFetch<CatalogueCategory[]>("catalogue/categories?include_inactive=true"),
      clientFetch<CatalogueBrand[]>("catalogue/brands"),
      clientFetch<VehicleMakeRow[]>("vehicles/catalog/makes-with-models"),
    ])
      .then(([categoryRows, brandRows, makeRows]) => {
        if (!active) return;
        setCategories(categoryRows ?? []);
        setBrands(brandRows ?? []);
        setMakes(makeRows ?? []);
        setModelMakeId((current) => current || makeRows?.[0]?.id || "");
        setError("");
      })
      .catch((caught: unknown) => {
        if (!active) return;
        if (caught instanceof ApiError && caught.status === 401) {
          router.replace("/login?next=%2Fadmin%2Fcatalogue");
          return;
        }
        setError(caught instanceof Error ? caught.message : "Could not load catalogue data.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [router, reloadKey]);

  function refreshCatalogue() {
    setError("");
    setLoading(true);
    setReloadKey((current) => current + 1);
  }

  async function saveCategory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!categoryName.trim()) return;
    setSaving(true);
    try {
      if (editingCategory === null) {
        await clientFetch("catalogue/categories", {
          method: "POST",
          body: JSON.stringify({ name: categoryName.trim(), product_type: categoryType }),
        });
      } else {
        await clientFetch(`catalogue/categories/${editingCategory}`, {
          method: "PATCH",
          body: JSON.stringify({ name: categoryName.trim() }),
        });
      }
      setCategoryName("");
      setEditingCategory(null);
      refreshCatalogue();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not save category.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleCategory(category: CatalogueCategory) {
    setError("");
    try {
      await clientFetch(`catalogue/categories/${category.id}`, {
        method: "PATCH",
        body: JSON.stringify({ is_active: !category.is_active }),
      });
      refreshCatalogue();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not update category.");
    }
  }

  async function saveBrand(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!brandName.trim()) return;
    setSaving(true);
    try {
      const body = { name: brandName.trim(), logo_url: brandLogo.trim() || undefined };
      if (editingBrand === null) {
        await clientFetch("catalogue/brands", { method: "POST", body: JSON.stringify(body) });
      } else {
        await clientFetch(`catalogue/brands/${editingBrand}`, { method: "PATCH", body: JSON.stringify(body) });
      }
      setBrandName("");
      setBrandLogo("");
      setEditingBrand(null);
      refreshCatalogue();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not save brand.");
    } finally {
      setSaving(false);
    }
  }

  async function saveMake(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!makeName.trim()) return;
    const models = makeModels.split(/\r?\n/).map((value) => value.trim()).filter(Boolean);
    setSaving(true);
    try {
      await clientFetch("vehicles/catalog/makes", {
        method: "POST",
        body: JSON.stringify({ name: makeName.trim(), vehicle_type: makeType, models }),
      });
      setMakeName("");
      setMakeModels("");
      refreshCatalogue();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not create vehicle make.");
    } finally {
      setSaving(false);
    }
  }

  async function saveModel(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!modelMakeId || !modelName.trim()) return;
    setSaving(true);
    try {
      await clientFetch("vehicles/catalog/models", {
        method: "POST",
        body: JSON.stringify({ make_id: modelMakeId, name: modelName.trim() }),
      });
      setModelName("");
      refreshCatalogue();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not create vehicle model.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="admin-workspace">
      <header className="admin-workspace-heading">
        <div>
          <p className="eyebrow">ADMIN WORKSPACE</p>
          <h1>Catalogue management</h1>
          <p>Manage product categories, brands and vehicle compatibility data.</p>
        </div>
        <button className="button button-secondary" type="button" onClick={refreshCatalogue} disabled={loading}>
          {loading ? "Loading..." : "Refresh"}
        </button>
      </header>

      <div className="admin-tabs" role="tablist" aria-label="Catalogue sections">
        <button type="button" role="tab" aria-selected={tab === "categories"} className={tab === "categories" ? "is-active" : ""} onClick={() => setTab("categories")}>Categories ({categories.length})</button>
        <button type="button" role="tab" aria-selected={tab === "brands"} className={tab === "brands" ? "is-active" : ""} onClick={() => setTab("brands")}>Brands ({brands.length})</button>
        <button type="button" role="tab" aria-selected={tab === "vehicles"} className={tab === "vehicles" ? "is-active" : ""} onClick={() => setTab("vehicles")}>Vehicles ({makes.length})</button>
      </div>

      {error && <p className="admin-alert" role="alert">{error}</p>}
      {loading ? <div className="admin-panel admin-empty">Loading catalogue...</div> : (
        <>
          {tab === "categories" && (
            <>
              <section className="admin-panel admin-form-panel">
                <div className="admin-panel-heading">
                  <div><h2>{editingCategory === null ? "Create category" : "Edit category"}</h2><p>Categories are assigned to parts or decorations.</p></div>
                </div>
                <form className="admin-form-grid admin-form-grid-compact" onSubmit={saveCategory}>
                  <label><span>Category name</span><input value={categoryName} onChange={(event) => setCategoryName(event.target.value)} required maxLength={100} /></label>
                  <label><span>Product type</span><select value={categoryType} disabled={editingCategory !== null} onChange={(event) => setCategoryType(event.target.value as ProductType)}><option value="part">Spare part</option><option value="decoration">Decoration</option></select></label>
                  <div className="admin-form-actions"><button className="button button-accent" type="submit" disabled={saving}>{saving ? "Saving..." : editingCategory === null ? "Add category" : "Save category"}</button>{editingCategory !== null && <button className="button button-secondary" type="button" onClick={() => { setEditingCategory(null); setCategoryName(""); }}>Cancel</button>}</div>
                </form>
              </section>
              <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Category</th><th>Type</th><th>Parent</th><th>Status</th><th>Actions</th></tr></thead><tbody>
                {categories.map((category) => <tr key={category.id}><td><strong>{category.name}</strong><small>#{category.id}</small></td><td>{category.product_type}</td><td>{category.parent_id ?? "Root"}</td><td><span className={`admin-status ${category.is_active ? "status-completed" : "status-cancelled"}`}>{category.is_active ? "Active" : "Inactive"}</span></td><td><div className="admin-row-actions"><button type="button" onClick={() => { setEditingCategory(category.id); setCategoryName(category.name); setCategoryType(category.product_type); }}>Edit</button><button type="button" onClick={() => void toggleCategory(category)}>{category.is_active ? "Deactivate" : "Activate"}</button></div></td></tr>)}
-                {categories.length === 0 && <tr><td colSpan={5}>No categories found.</td></tr>}
              </tbody></table></div>
            </>
          )}

          {tab === "brands" && (
            <>
              <section className="admin-panel admin-form-panel">
                <div className="admin-panel-heading"><div><h2>{editingBrand === null ? "Create brand" : "Edit brand"}</h2><p>Add or update product manufacturers and labels.</p></div></div>
                <form className="admin-form-grid admin-form-grid-compact" onSubmit={saveBrand}>
                  <label><span>Brand name</span><input value={brandName} onChange={(event) => setBrandName(event.target.value)} required maxLength={100} /></label>
                  <label><span>Logo URL (optional)</span><input type="url" value={brandLogo} onChange={(event) => setBrandLogo(event.target.value)} placeholder="https://..." /></label>
                  <div className="admin-form-actions"><button className="button button-accent" type="submit" disabled={saving}>{saving ? "Saving..." : editingBrand === null ? "Add brand" : "Save brand"}</button>{editingBrand !== null && <button className="button button-secondary" type="button" onClick={() => { setEditingBrand(null); setBrandName(""); setBrandLogo(""); }}>Cancel</button>}</div>
                </form>
              </section>
              <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Brand</th><th>Logo</th><th>Actions</th></tr></thead><tbody>
                {brands.map((brand) => <tr key={brand.id}><td><strong>{brand.name}</strong><small>#{brand.id}</small></td><td>{brand.logo_url ? <a href={brand.logo_url} target="_blank" rel="noreferrer">View logo</a> : "—"}</td><td><div className="admin-row-actions"><button type="button" onClick={() => { setEditingBrand(brand.id); setBrandName(brand.name); setBrandLogo(brand.logo_url ?? ""); }}>Edit</button></div></td></tr>)}
-                {brands.length === 0 && <tr><td colSpan={3}>No brands found.</td></tr>}
              </tbody></table></div>
            </>
          )}

          {tab === "vehicles" && (
            <>
              <div className="admin-catalogue-two-col">
                <section className="admin-panel admin-form-panel">
                  <div className="admin-panel-heading"><div><h2>Add vehicle make</h2><p>You can add initial models on separate lines.</p></div></div>
                  <form className="admin-form-grid" onSubmit={saveMake}>
                    <label><span>Make name</span><input value={makeName} onChange={(event) => setMakeName(event.target.value)} required maxLength={100} /></label>
                    <label><span>Vehicle type</span><select value={makeType} onChange={(event) => setMakeType(event.target.value as "car" | "bike")}><option value="car">Car</option><option value="bike">Bike</option></select></label>
                    <label className="admin-form-wide"><span>Models (one per line)</span><textarea rows={4} value={makeModels} onChange={(event) => setMakeModels(event.target.value)} placeholder={"Corolla\nYaris"} /></label>
                    <div className="admin-form-actions admin-form-wide"><button className="button button-accent" type="submit" disabled={saving}>{saving ? "Saving..." : "Add make"}</button></div>
                  </form>
                </section>
                <section className="admin-panel admin-form-panel">
                  <div className="admin-panel-heading"><div><h2>Add vehicle model</h2><p>Add a model to an existing make.</p></div></div>
                  <form className="admin-form-grid" onSubmit={saveModel}>
                    <label className="admin-form-wide"><span>Vehicle make</span><select value={modelMakeId} onChange={(event) => setModelMakeId(event.target.value)} required><option value="">Select make</option>{makes.map((make) => <option key={make.id} value={make.id}>{make.name} ({make.vehicle_type})</option>)}</select></label>
                    <label className="admin-form-wide"><span>Model name</span><input value={modelName} onChange={(event) => setModelName(event.target.value)} required maxLength={100} /></label>
                    <div className="admin-form-actions admin-form-wide"><button className="button button-accent" type="submit" disabled={saving || !makes.length}>{saving ? "Saving..." : "Add model"}</button></div>
                  </form>
                </section>
              </div>
              <div className="admin-make-grid">
                {makes.map((make) => <article className="admin-panel admin-make-card" key={make.id}><div><span className="admin-status status-confirmed">{make.vehicle_type}</span><h3>{make.name}</h3></div><p>{make.models?.length ?? 0} models</p><ul>{make.models?.map((model) => <li key={model.id}>{model.name}</li>)}</ul></article>)}
                {makes.length === 0 && <div className="admin-panel admin-empty">No vehicle makes found.</div>}
              </div>
              <p className="admin-catalogue-note">Vehicle makes and models can be created here. Editing or deleting them requires additional backend endpoints.</p>
            </>
          )}
        </>
      )}
    </section>
  );
}
