"use client";

import { useId, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ErrorState } from "@/components/feedback/error-state";
import { LoadingState } from "@/components/feedback/loading-state";
import { useToast } from "@/components/feedback/toast-provider";
import { useApi } from "@/hooks/use-api";
import { clientFetch } from "@/lib/api/client";
import { formatTk } from "@/lib/utils/format";

type VehicleType = "car" | "bike" | "both";
type ServiceCategory = { id: number; name: string };
type Service = {
  id: number;
  category_id: number;
  category?: ServiceCategory;
  name: string;
  vehicle_type: VehicleType;
  price: string;
  duration_minutes: number;
  warranty_days: number;
  is_active: boolean;
  inclusions?: { id?: number; title: string; sort_order: number }[];
};
type FormState = { name: string; category_id: string; vehicle_type: VehicleType; price: string; duration_minutes: string; warranty_days: string; inclusions: string[] };

const VEHICLES: Record<VehicleType, string> = { car: "Car", bike: "Bike", both: "Car & bike" };
const PAGE_SIZE = 10;
function visiblePageNumbers(current: number, total: number) {
  const start = Math.max(1, Math.min(current - 2, total - 4));
  return Array.from({ length: Math.min(total, 5) }, (_, index) => start + index);
}
const th = "px-4 py-4 text-left text-[17px] font-medium text-black";
const td = "px-4 py-4 text-left text-[15px] text-black align-middle";
const input = "w-full rounded-full border border-[#BDBDBD] bg-white px-4 py-2.5 text-[16px] text-black placeholder:text-[#9A9A9A] disabled:cursor-wait disabled:opacity-60";
const primary = "cursor-pointer rounded-[12px] border border-[#F26B21] bg-[#F26B21] px-6 py-3 text-[16px] font-bold text-white transition hover:border-[#DD5C18] hover:bg-[#DD5C18] disabled:cursor-wait disabled:opacity-60";

function formatDuration(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours === 0) return `${rest} min`;
  return rest === 0 ? `${hours} h` : `${hours} h ${rest} min`;
}

function toForm(service?: Service): FormState {
  return {
    name: service?.name ?? "",
    category_id: service ? String(service.category_id) : "",
    vehicle_type: service?.vehicle_type ?? "car",
    price: service ? String(Number(service.price)) : "",
    duration_minutes: service ? String(service.duration_minutes) : "",
    warranty_days: service ? String(service.warranty_days) : "",
    inclusions: service?.inclusions?.length ? service.inclusions.map((item) => item.title) : [""],
  };
}

function Field({ label, htmlFor, error, children }: { label: string; htmlFor: string; error?: string; children: ReactNode }) {
  return (
    <div className="grid gap-1.5">
      <label htmlFor={htmlFor} className="text-[16px] font-medium text-black">{label}</label>
      {children}
      {error ? <span role="alert" className="text-[13px] text-[#B42318]">{error}</span> : null}
    </div>
  );
}

export default function AdminServicesPage() {
  const pathname = usePathname();
  const router = useRouter();
  const isCreatePage = pathname.endsWith("/new");
  const { data: services, error, reload } = useApi<Service[]>("services?include_inactive=true");
  const { data: categories } = useApi<ServiceCategory[]>("service-categories");
  const [editing, setEditing] = useState<Service | null>(null);
  const [page, setPage] = useState(1);

  if (error && !services) return <ErrorState message={error} onRetry={reload} />;
  if (!services) return <LoadingState label="Loading services…" />;

  const list = Array.isArray(services) ? services : [];
  const pageCount = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const visiblePages = visiblePageNumbers(currentPage, pageCount);
  const pageServices = list.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const firstResult = list.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const lastResult = Math.min(currentPage * PAGE_SIZE, list.length);

  return (
    <section>
      <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="m-0 text-[32px] font-bold text-black">{isCreatePage ? "Add service" : "Services"}</h1>
          {isCreatePage && <p className="mt-2 text-[15px] text-[#62758A]">Add a service to your workshop catalogue.</p>}
        </div>
        {isCreatePage ? <Link href="/admin/services" className="inline-flex items-center gap-2 rounded-[12px] border border-[#F26B21] bg-[#F26B21] px-5 py-3 text-[16px] font-bold !text-white transition hover:border-[#DD5C18] hover:bg-[#DD5C18]"><span aria-hidden="true">←</span>Back to services</Link> : <Link href="/admin/services/new" className="inline-flex items-center gap-2 rounded-[12px] border border-[#F26B21] bg-[#F26B21] px-5 py-3 text-[16px] font-bold !text-white transition hover:border-[#DD5C18] hover:bg-[#DD5C18]"><span aria-hidden="true">＋</span>Add service</Link>}
      </div>

      {isCreatePage && <ServiceForm
        key="new-service"
        categories={categories ?? []}
        onCancel={() => router.push("/admin/services")}
        onSaved={() => router.push("/admin/services")}
        onDeactivated={() => router.push("/admin/services")}
      />}

      {!isCreatePage && <div className="overflow-x-auto rounded-[24px] border border-[#E0E0E0] bg-white">
        <table className="w-full min-w-[840px] border-collapse">
          <thead>
            <tr className="border-b border-[#C9C9C9]">
              <th scope="col" className={th}>Name</th>
              <th scope="col" className={th}>Category</th>
              <th scope="col" className={th}>Vehicle</th>
              <th scope="col" className={th}>Duration</th>
              <th scope="col" className={th}>Price</th>
              <th scope="col" className={th}>Status</th>
              <th scope="col" className={th}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {list.length === 0 ? (
              <tr><td colSpan={7} className="px-4 py-10 text-center text-[15px] text-[#8A8A8A]">No services yet. Use “Add service” to create one.</td></tr>
            ) : (
              pageServices.map((service) => (
                  <tr key={service.id} className="border-t border-[#C9C9C9] first:border-t-0 hover:bg-[#F6F8FC]">
                    <td className={`${td} font-semibold`}>{service.name}</td>
                    <td className={td}>{service.category?.name ?? "—"}</td>
                    <td className={td}>{VEHICLES[service.vehicle_type] ?? service.vehicle_type}</td>
                    <td className={td}>{formatDuration(service.duration_minutes)}</td>
                    <td className={`${td} whitespace-nowrap`}>{formatTk(service.price)}</td>
                    <td className={td}>
                      <span className={`inline-block rounded-full px-3 py-0.5 text-[14px] font-semibold ${service.is_active ? "bg-[#DDF6DE] text-[#3FA64F]" : "bg-[#FADBDB] text-[#D14343]"}`}>
                        {service.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className={td}><button type="button" onClick={() => setEditing(service)} className="cursor-pointer rounded-[9px] border border-[#D8E2EF] bg-[#F7FAFF] px-4 py-2 text-[14px] font-semibold text-[#174A7E] hover:bg-[#EAF2FB]">Edit</button></td>
                  </tr>
              ))
            )}
          </tbody>
        </table>
      </div>}

      {!isCreatePage && list.length > PAGE_SIZE && <nav className="admin-pagination" aria-label="Service pages">
        <p className="admin-pagination-range">Showing {firstResult}–{lastResult} of {list.length} services</p>
        <div className="admin-pagination-controls">
        <button type="button" className="admin-page-pill admin-page-direction" onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={currentPage === 1}>Previous</button>
        {visiblePages.map((pageNumber) => <button key={pageNumber} type="button" className={`admin-page-pill ${pageNumber === currentPage ? "is-current" : ""}`} aria-label={`Page ${pageNumber}`} aria-current={pageNumber === currentPage ? "page" : undefined} onClick={() => setPage(pageNumber)}>{pageNumber}</button>)}
        <button type="button" className="admin-page-pill admin-page-direction" onClick={() => setPage((current) => Math.min(pageCount, current + 1))} disabled={currentPage >= pageCount}>Next</button>
        </div>
      </nav>}

      {editing && <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1F33]/55 p-4" onClick={(event) => { if (event.target === event.currentTarget) setEditing(null); }}>
        <ServiceForm key={editing.id} service={editing} categories={categories ?? []} onCancel={() => setEditing(null)} onSaved={() => { setEditing(null); reload(); }} onDeactivated={() => { setEditing(null); reload(); }} />
      </div>}
    </section>
  );
}

function ServiceForm({ service, categories, onSaved, onDeactivated, onCancel }: {
  service?: Service;
  categories: ServiceCategory[];
  onSaved: (id?: number) => void;
  onDeactivated: () => void;
  onCancel: () => void;
}) {
  const uid = useId();
  const { toast } = useToast();
  const [form, setForm] = useState<FormState>(() => toForm(service));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState<"save" | "deactivate" | null>(null);
  const editing = Boolean(service);
  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => setForm((previous) => ({ ...previous, [key]: value }));

  function validate() {
    const next: Record<string, string> = {};
    if (!form.name.trim()) next.name = "Enter a service name.";
    else if (form.name.trim().length > 150) next.name = "Keep the name under 150 characters.";
    if (!form.category_id) next.category_id = "Choose a category.";
    if (!/^\d+(\.\d{1,2})?$/.test(form.price.trim())) next.price = "Enter a price like 1200 or 1200.50.";
    if (!/^\d+$/.test(form.duration_minutes.trim()) || Number(form.duration_minutes) < 1) next.duration_minutes = "Enter whole minutes (1 or more).";
    if (form.warranty_days.trim() !== "" && !/^\d+$/.test(form.warranty_days.trim())) next.warranty_days = "Enter whole days (0 or more).";
    return next;
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    const problems = validate();
    setErrors(problems);
    if (Object.keys(problems).length) return;

    const body = {
      category_id: Number(form.category_id),
      name: form.name.trim(),
      vehicle_type: form.vehicle_type,
      price: Number(form.price),
      duration_minutes: Number(form.duration_minutes),
      warranty_days: form.warranty_days.trim() === "" ? 0 : Number(form.warranty_days),
      inclusions: form.inclusions.map((title) => title.trim()).filter(Boolean).map((title, index) => ({ title, sort_order: index })),
    };

    setBusy("save");
    try {
      const saved = service
        ? await clientFetch<Service>(`services/${service.id}`, { method: "PATCH", body: JSON.stringify(body) })
        : await clientFetch<Service>("services", { method: "POST", body: JSON.stringify(body) });
      toast(service ? "Service updated." : "Service created.");
      onSaved(saved?.id);
    } catch (caught) {
      setMessage(caught instanceof Error ? caught.message : "Could not save this service.");
    } finally {
      setBusy(null);
    }
  }

  async function toggleActive() {
    if (!service) return;
    if (service.is_active && !window.confirm(`Deactivate “${service.name}”? Customers will no longer see it.`)) return;
    setBusy("deactivate");
    setMessage("");
    try {
      if (service.is_active) await clientFetch(`services/${service.id}`, { method: "DELETE" });
      else await clientFetch(`services/${service.id}`, { method: "PATCH", body: JSON.stringify({ is_active: true }) });
      toast(service.is_active ? "Service deactivated." : "Service reactivated.");
      onDeactivated();
    } catch (caught) {
      setMessage(caught instanceof Error ? caught.message : "Could not deactivate this service.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <form onSubmit={submit} noValidate className={`${editing ? "max-h-[90vh] w-full max-w-[620px] overflow-y-auto" : "w-full max-w-[760px]"} grid gap-4 rounded-[24px] border border-[#E0E0E0] bg-white p-6 shadow-2xl`} aria-label={editing ? "Edit service" : "Add service"} role={editing ? "dialog" : undefined} aria-modal={editing ? true : undefined}>
      <div className="flex items-center justify-between gap-4"><h2 className="m-0 text-[24px] font-bold text-black">{editing ? "Edit service" : "Service details"}</h2><button type="button" aria-label="Close form" onClick={onCancel} className="grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-full border border-[#DDE3EA] bg-white text-[22px] leading-none text-[#53677D] hover:bg-[#F5F7FA]">×</button></div>

      <Field label="Name" htmlFor={`${uid}-name`} error={errors.name}>
        <input id={`${uid}-name`} className={input} value={form.name} onChange={(event) => set("name", event.target.value)} maxLength={150} />
      </Field>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Category" htmlFor={`${uid}-category`} error={errors.category_id}>
          <select id={`${uid}-category`} className={input} value={form.category_id} onChange={(event) => set("category_id", event.target.value)}>
            <option value="">Select</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>{category.name}</option>
            ))}
          </select>
        </Field>
        <Field label="Vehicle" htmlFor={`${uid}-vehicle`}>
          <select id={`${uid}-vehicle`} className={input} value={form.vehicle_type} onChange={(event) => set("vehicle_type", event.target.value as VehicleType)}>
            {(Object.keys(VEHICLES) as VehicleType[]).map((value) => (
              <option key={value} value={value}>{VEHICLES[value]}</option>
            ))}
          </select>
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Price" htmlFor={`${uid}-price`} error={errors.price}>
          <input id={`${uid}-price`} className={input} inputMode="decimal" placeholder="TK" value={form.price} onChange={(event) => set("price", event.target.value)} />
        </Field>
        <Field label="Duration (min)" htmlFor={`${uid}-duration`} error={errors.duration_minutes}>
          <input id={`${uid}-duration`} className={input} inputMode="numeric" value={form.duration_minutes} onChange={(event) => set("duration_minutes", event.target.value)} />
        </Field>
      </div>

      <Field label="Warranty (days)" htmlFor={`${uid}-warranty`} error={errors.warranty_days}>
        <input id={`${uid}-warranty`} className={input} inputMode="numeric" placeholder="Days" value={form.warranty_days} onChange={(event) => set("warranty_days", event.target.value)} />
      </Field>

      <fieldset className="m-0 grid gap-2.5 border-0 p-0">
        <legend className="mb-1.5 p-0 text-[16px] font-medium text-black">What it includes</legend>
        {form.inclusions.map((title, index) => (
          <div key={index} className="flex items-center gap-2">
            <input
              className={input}
              aria-label={`Included item ${index + 1}`}
              value={title}
              maxLength={255}
              onChange={(event) => set("inclusions", form.inclusions.map((item, position) => (position === index ? event.target.value : item)))}
            />
            <button type="button" aria-label={`Remove included item ${index + 1}`} onClick={() => set("inclusions", form.inclusions.length > 1 ? form.inclusions.filter((_, position) => position !== index) : [""])} className="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-full border-0 bg-transparent text-[18px] text-[#8A8A8A] hover:bg-[#F0F0F0] hover:text-[#B42318]">×</button>
          </div>
        ))}
        <button type="button" onClick={() => set("inclusions", [...form.inclusions, ""])} className="w-fit cursor-pointer border-0 bg-transparent p-0 text-[15px] font-semibold text-[#2B5FBF] hover:underline">+ Add item</button>
      </fieldset>

      {message ? <p role="alert" className="m-0 rounded-[12px] bg-[#FFF1F0] px-3 py-2 text-[14px] text-[#B42318]">{message}</p> : null}

      <div className="mt-2 flex flex-wrap items-center gap-3">
        <button type="submit" disabled={busy !== null} className={primary}>{busy === "save" ? "Saving…" : editing ? "Save changes" : "Create service"}</button>
        <button type="button" onClick={onCancel} disabled={busy !== null} className="cursor-pointer rounded-full border border-[#DDE3EA] bg-white px-5 py-2.5 text-[16px] font-medium text-[#40546A] hover:bg-[#F5F7FA]">Cancel</button>
        {editing ? (
          <button type="button" onClick={toggleActive} disabled={busy !== null} className={`cursor-pointer rounded-full border bg-white px-5 py-2.5 text-[16px] font-medium disabled:cursor-wait disabled:opacity-60 ${service?.is_active ? "border-[#D14343] text-[#C93A3A] hover:bg-[#FFF3F3]" : "border-[#16804B] text-[#16804B] hover:bg-[#E8F7EF]"}`}>
            {busy === "deactivate" ? (service?.is_active ? "Deactivating…" : "Reactivating…") : service?.is_active ? "Deactivate" : "Reactivate"}
          </button>
        ) : null}
      </div>
    </form>
  );
}
