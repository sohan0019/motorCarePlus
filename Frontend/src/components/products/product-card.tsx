import Image from "next/image";
import Link from "next/link";
import { AddToCartButton } from "@/components/home/add-to-cart-button";
import { formatTk } from "@/lib/utils/format";
import type { CatalogueProduct } from "@/types/product";

function getImageSource(value: string) {
  if (/^https?:\/\//i.test(value)) {
    try {
      const url = new URL(value);
      if (url.pathname.startsWith("/uploads/")) return `/api${url.pathname}${url.search}`;
      return value;
    } catch {
      return value;
    }
  }
  return `/api/${value.replace(/^\/+/, "")}`;
}

function vehicleLabel(type: CatalogueProduct["vehicle_type"]) {
  if (type === "both") return "Car & bike";
  return type === "bike" ? "Bike" : "Car";
}

export function ProductCard({
  product,
  demoMode = false,
}: {
  product: CatalogueProduct;
  demoMode?: boolean;
}) {
  const inStock = product.stock > 0;
  const detailHref = `/${product.product_type === "part" ? "parts" : "decorations"}/${product.id}`;

  return (
    <article className="parts-product-card">
      <Link className="parts-product-photo-link" href={detailHref} aria-label={`View ${product.name}`}>
      <div className="parts-product-photo">
        {product.image_url ? (
          <Image
            src={getImageSource(product.image_url)}
            alt={product.name}
            fill
            sizes="(max-width: 700px) 100vw, (max-width: 1100px) 45vw, 25vw"
            unoptimized
            className="parts-product-photo-image"
          />
        ) : (
          <span className="parts-product-photo-placeholder">Photo</span>
        )}
      </div>
      </Link>

      <div className="parts-product-copy">
        <h2 className="parts-product-name"><Link href={detailHref}>{product.name}</Link></h2>
        <p className="parts-product-meta">
          {product.brand?.name ?? "Unbranded"} <span aria-hidden="true">·</span>{" "}
          {product.category?.name ?? "Parts"}
        </p>
        <p className="parts-product-fitment">Fits: {vehicleLabel(product.vehicle_type)}</p>

        <div className="parts-product-price-row">
          <strong>{formatTk(product.price)}</strong>
          <span className={`parts-stock ${inStock ? "is-in-stock" : "is-out-of-stock"}`}>
            {inStock ? "In stock" : "Out of stock"}
          </span>
        </div>

        <AddToCartButton
          productId={product.id}
          productName={product.name}
          disabled={!inStock}
          demoMode={demoMode}
        />
      </div>
    </article>
  );
}
