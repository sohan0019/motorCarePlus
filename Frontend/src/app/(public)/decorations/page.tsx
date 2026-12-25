import { Suspense } from "react";
import { DecorationsCatalogue } from "@/components/catalogue/decorations-catalogue";

export default function DecorationsPage() {
  return <Suspense fallback={<div className="container page-section">Loading accessories…</div>}><DecorationsCatalogue /></Suspense>;
}
