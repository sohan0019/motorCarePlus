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
  const [editingMakeId, setEditingMakeId] = useState<string | null>(null);
  const [editingMakeName, setEditingMakeName] = useState("");
  const [editingModelId, setEditingModelId] = useState<string | null>(null);
  const [editingModelName, setEditingModelName] = useState("");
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
        setModelMakeId((current) => makeRows?.some((make) => make.id === current) ? current : makeRows?.[0]?.id || "");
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

  const selectedMake = makes.find((make) => make.id === modelMakeId) ?? makes[0];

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

  async function saveMakeEdit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editingMakeId || !editingMakeName.trim()) return;
    setSaving(true);
    setError("");
    try {
      await clientFetch(`vehicles/catalog/makes/${editingMakeId}`, { method: "PATCH", body: JSON.stringify({ name: editingMakeName.trim() }) });
      setEditingMakeId(null);
      refreshCatalogue();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not update vehicle make.");
    } finally { setSaving(false); }
  }

  async function deleteMake(make: VehicleMakeRow) {
    if (!window.confirm(`Delete ${make.name}? Makes with models cannot be deleted.`)) return;
    try {
      await clientFetch(`vehicles/catalog/makes/${make.id}`, { method: "DELETE" });
      refreshCatalogue();
    } catch (caught) { setError(caught instanceof Error ? caught.message : "Could not delete vehicle make."); }
  }

  async function saveModelEdit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editingModelId || !editingModelName.trim()) return;
    setSaving(true);
    setError("");
    try {
      await clientFetch(`vehicles/catalog/models/${editingModelId}`, { method: "PATCH", body: JSON.stringify({ name: editingModelName.trim() }) });
      setEditingModelId(null);
      refreshCatalogue();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not update vehicle model.");
    } finally { setSaving(false); }
  }

  async function deleteModel(model: MakeModel) {
    if (!window.confirm(`Delete ${model.name}? Models used by saved vehicles or products cannot be deleted.`)) return;
    try {
      await clientFetch(`vehicles/catalog/models/${model.id}`, { method: "DELETE" });
      refreshCatalogue();
    } catch (caught) { setError(caught instanceof Error ? caught.message : "Could not delete vehicle model."); }
  }

  return (
    <section className="admin-workspace">
      <header className="admin-workspace-heading">
        <div>
          <p className="eyebrow">ADMIN WORKSPACE</p>
          <h1>Catalogue management</h1>
          <p>Manage product categories, brands and vehicle compatibility data.</p>
        </div>
        <button className="button button-secondary !text-white" type="button" onClick={refreshCatalogue} disabled={loading}>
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
              <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Category</th><th>Type</th><th>Status</th><th>Actions</th></tr></thead><tbody>
                {categories.map((category) => <tr key={category.id}><td><strong>{category.name}</strong><small>#{category.id}</small></td><td>{category.product_type}</td><td><span className={`admin-status ${category.is_active ? "status-completed" : "status-cancelled"}`}>{category.is_active ? "Active" : "Inactive"}</span></td><td><div className="admin-row-actions"><button type="button" onClick={() => { setEditingCategory(category.id); setCategoryName(category.name); setCategoryType(category.product_type); }}>Edit</button><button type="button" onClick={() => void toggleCategory(category)}>{category.is_active ? "Deactivate" : "Activate"}</button></div></td></tr>)}
                {categories.length === 0 && <tr><td colSpan={4}>No categories found.</td></tr>}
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
                {brands.length === 0 && <tr><td colSpan={3}>No brands found.</td></tr>}
              </tbody></table></div>
            </>
          )}

          {tab === "vehicles" && (
            <>
              <div className="admin-catalogue-two-col">
                <section className="admin-panel admin-form-panel">
                  <div className="admin-panel-heading"><div><h2>Makes</h2><p>Select a make to view and manage its models.</p></div><span className="admin-workspace-count">{makes.length} makes</span></div>
                  <div className="admin-table-wrap"><table className="admin-table admin-makes-table"><thead><tr><th>Make</th><th>Type</th><th>Models</th><th>Actions</th></tr></thead><tbody>
                    {makes.map((make) => <tr key={make.id} onClick={() => setModelMakeId(make.id)} className={`admin-make-row ${selectedMake?.id === make.id ? "is-selected" : ""}`} aria-selected={selectedMake?.id === make.id}><td>{editingMakeId === make.id ? <form className="admin-inline-edit" onSubmit={saveMakeEdit} onClick={(event) => event.stopPropagation()}><input aria-label={`Edit ${make.name}`} value={editingMakeName} onChange={(event) => setEditingMakeName(event.target.value)} autoFocus /><button type="submit" disabled={saving}>Save</button><button type="button" onClick={() => setEditingMakeId(null)}>Cancel</button></form> : <strong>{make.name}</strong>}</td><td><span className="admin-status status-confirmed">{make.vehicle_type}</span></td><td>{make.models?.length ?? 0}</td><td><div className="admin-row-actions" onClick={(event) => event.stopPropagation()}><button type="button" onClick={() => { setEditingMakeId(make.id); setEditingMakeName(make.name); }}>Edit</button>{!make.models?.length && <button type="button" className="danger" onClick={() => void deleteMake(make)}>Delete</button>}</div></td></tr>)}
                    {makes.length === 0 && <tr><td colSpan={4}>No vehicle makes found. Add one below.</td></tr>}
                  </tbody></table></div>
                  <div className="admin-add-make">
                    <h3>Add make</h3>
                    <form className="admin-form-grid admin-form-grid-compact" onSubmit={saveMake}>
                      <label><span>Make name</span><input value={makeName} onChange={(event) => setMakeName(event.target.value)} required maxLength={100} /></label>
                      <label><span>Vehicle type</span><select value={makeType} onChange={(event) => setMakeType(event.target.value as "car" | "bike")}><option value="car">Car</option><option value="bike">Bike</option></select></label>
                      <div className="admin-form-actions admin-form-wide"><button className="button button-accent" type="submit" disabled={saving}>{saving ? "Saving..." : "+ Add make"}</button></div>
                    </form>
                  </div>
                </section>
                <section className="admin-panel admin-form-panel">
                  <div className="admin-panel-heading"><div><p className="eyebrow">{selectedMake ? selectedMake.vehicle_type.toUpperCase() : "VEHICLE CATALOGUE"}</p><h2>Models{selectedMake ? ` of ${selectedMake.name}` : ""}</h2><p>{selectedMake ? `${selectedMake.models?.length ?? 0} models in this make` : "Select a make to manage its models."}</p></div></div>
                  <div className="admin-model-list">
                    {selectedMake?.models?.length ? selectedMake.models.map((model) => <div className="admin-model-row" key={model.id}>{editingModelId === model.id ? <form className="admin-inline-edit" onSubmit={saveModelEdit}><input aria-label={`Edit ${model.name}`} value={editingModelName} onChange={(event) => setEditingModelName(event.target.value)} autoFocus /><button type="submit" disabled={saving}>Save</button><button type="button" onClick={() => setEditingModelId(null)}>Cancel</button></form> : <><span>{model.name}</span><div className="admin-row-actions"><button type="button" onClick={() => { setEditingModelId(model.id); setEditingModelName(model.name); }}>Edit</button><button type="button" className="danger" onClick={() => void deleteModel(model)}>Delete</button></div></>}</div>) : <p className="admin-empty">No models added to this make yet.</p>}
                  </div>
                  <div className="admin-add-make"><h3>Add model</h3>
                  <form className="admin-form-grid" onSubmit={saveModel}>
                    <label className="admin-form-wide"><span>Model name</span><input value={modelName} onChange={(event) => setModelName(event.target.value)} required maxLength={100} disabled={!selectedMake} placeholder={selectedMake ? "e.g. Corolla" : "Choose a make first"} /></label>
                    <div className="admin-form-actions admin-form-wide"><button className="button button-accent" type="submit" disabled={saving || !selectedMake}>{saving ? "Saving..." : "+ Add model"}</button></div>
                  </form>
                  </div>
                </section>
              </div>
            </>
          )}
        </>
      )}
    </section>
  );
}
