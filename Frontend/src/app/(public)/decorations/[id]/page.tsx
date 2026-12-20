import { Suspense } from "react";
import { ProductDetail } from "@/components/products/product-detail";
import { LoadingState } from "@/components/feedback/loading-state";

type DecorationDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default function DecorationDetailPage({ params }: DecorationDetailPageProps) {
  return (
    <Suspense
      fallback={
        <section className="product-detail-section">
          <div className="container">
            <LoadingState label="Loading decoration details…" />
          </div>
        </section>
      }
    >
      <DecorationDetailContent params={params} />
    </Suspense>
  );
}

async function DecorationDetailContent({ params }: DecorationDetailPageProps) {
  const { id } = await params;
  return <ProductDetail productId={id} productType="decoration" />;
}
