import { Suspense } from "react";
import { PartsCatalogue } from "@/components/catalogue/parts-catalogue";

export default function PartsPage() {
  return <Suspense fallback={<div className="container page-section">Loading parts…</div>}><PartsCatalogue /></Suspense>;
}
