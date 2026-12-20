import { Suspense } from "react";
import { ProductDetail } from "@/components/products/product-detail";
import { LoadingState } from "@/components/feedback/loading-state";

type PartDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default function PartDetailPage({ params }: PartDetailPageProps) {
  return (
    <Suspense
      fallback={
        <section className="product-detail-section">
          <div className="container">
            <LoadingState label="Loading spare part details…" />
          </div>
        </section>
      }
    >
      <PartDetailContent params={params} />
    </Suspense>
  );
}

async function PartDetailContent({ params }: PartDetailPageProps) {
  const { id } = await params;
  return <ProductDetail productId={id} productType="part" />;
}
