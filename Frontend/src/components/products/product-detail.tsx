"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AddToCartButton } from "@/components/home/add-to-cart-button";
import { clientFetch } from "@/lib/api/client";
import { ApiError } from "@/lib/api/errors";
import {
  getMockPartById,
  getRelatedMockParts,
  mockVehicleMakes,
} from "@/lib/mock/parts";
import {
  getMockDecorationById,
  getRelatedMockDecorations,
} from "@/lib/mock/decorations";
import { formatTk } from "@/lib/utils/format";
import type { CatalogueProduct, ProductType } from "@/types/product";

type ProductDetailResult = {
  product: CatalogueProduct | null;
  isDemo: boolean;
  error: string;
};

function imageSource(value: string) {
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
  if (type === "both") return "Car and bike";
  return type === "bike" ? "Motorcycle" : "Car";
}

function compatibleModelNames(product: CatalogueProduct) {
  if (product.compatible_models?.length) {
    return product.compatible_models.map((model) =>
      [model.make?.name, model.name].filter(Boolean).join(" "),
    );
  }
  const ids = product.fits_model_ids ?? [];
  return mockVehicleMakes.flatMap((make) =>
    make.models
      .filter((model) => ids.includes(model.id))
      .map((model) => `${make.name} ${model.name}`),
  );
}

export function ProductDetail({
  productId,
  productType,
}: {
  productId: string;
  productType: ProductType;
}) {
  const [result, setResult] = useState<ProductDetailResult | null>(null);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const collectionPath = productType === "part" ? "parts" : "decorations";
  const collectionLabel = productType === "part" ? "Spare parts" : "Decorations";
  const productNumber = Number(productId);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    clientFetch<CatalogueProduct>(`${collectionPath}/${encodeURIComponent(productId)}`, {
      signal: controller.signal,
    })
      .then((product) => {
        if (active) setResult({ product, isDemo: false, error: "" });
      })
      .catch((caught: unknown) => {
        if (!active) return;
        if (process.env.NODE_ENV === "development") {
          const mockProduct = Number.isSafeInteger(productNumber)
            ? productType === "part"
              ? getMockPartById(productNumber)
              : getMockDecorationById(productNumber)
            : null;
          if (mockProduct) {
            setResult({ product: mockProduct, isDemo: true, error: "" });
            return;
          }
        }
        setResult({
          product: null,
          isDemo: false,
          error: caught instanceof ApiError
            ? caught.message
            : "We couldn't load this product. Please check your connection and try again.",
        });
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [collectionPath, productId, productNumber, productType]);

  const product = result?.product;
  const models = product ? compatibleModelNames(product) : [];
  const productImages = product
    ? [...new Set([product.image_url, ...(product.gallery_images ?? [])]
        .filter((image): image is string => Boolean(image)))]
    : [];
  const activeImage = productImages[selectedImageIndex] ?? productImages[0];
  const relatedProducts = product && result?.isDemo
    ? productType === "part"
      ? getRelatedMockParts(product.id)
      : getRelatedMockDecorations(product.id)
    : [];

  if (!result) {
    return (
      <section className="product-detail-section">
        <div className="container">
          <div className="product-detail-skeleton" aria-label="Loading product">
            <div />
            <div><span /><span /><span /><span /></div>
          </div>
        </div>
      </section>
    );
  }

  if (!product) {
    return (
      <section className="product-detail-section">
        <div className="container">
          <div className="product-detail-state" role="alert">
            <span className="product-detail-state-icon" aria-hidden="true">!</span>
            <h1>Product unavailable</h1>
            <p>{result.error || "This product may have been removed or is no longer available."}</p>
            <Link className="button button-secondary" href={`/${collectionPath}`}>
              Back to {collectionLabel.toLowerCase()}
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const inStock = product.stock > 0;
  const marketPrice = Number(product.market_price ?? 0);
  const currentPrice = Number(product.price);
  const hasDiscount = Number.isFinite(marketPrice) && marketPrice > currentPrice;

  return (
    <section className="product-detail-section">
      <div className="container">
        <nav className="product-detail-breadcrumb" aria-label="Breadcrumb">
          <Link href="/">Home</Link><span aria-hidden="true">/</span>
          <Link href={`/${collectionPath}`}>{collectionLabel}</Link>
          <span aria-hidden="true">/</span><span aria-current="page">{product.name}</span>
        </nav>

        {result.isDemo && (
          <p className="product-detail-demo-note" role="status">
            <strong>Demo preview</strong>
            <span>Showing sample product information while the shared backend is unavailable.</span>
          </p>
        )}

        <div className="product-detail-layout">
          <div className="product-detail-gallery">
            <div className="product-detail-main-image">
              {activeImage ? (
                <Image
                  src={imageSource(activeImage)}
                  alt={product.name}
                  fill
                  priority
                  unoptimized
                  sizes="(max-width: 800px) 100vw, 52vw"
                />
              ) : (
                <div className="product-detail-image-placeholder">
                  <span className="product-detail-placeholder-mark">MC+</span>
                  <span>Product image</span>
                </div>
              )}
              {hasDiscount && <span className="product-detail-discount">Special price</span>}
            </div>

            {productImages.length > 1 && (
              <div className="product-detail-thumbnails" aria-label="Product images">
                {productImages.map((image, index) => (
                  <button
                    key={`${image}-${index}`}
                    type="button"
                    className={`product-detail-thumbnail ${selectedImageIndex === index ? "is-active" : ""}`}
                    onClick={() => setSelectedImageIndex(index)}
                    aria-label={`View product image ${index + 1}`}
                    aria-pressed={selectedImageIndex === index}
                  >
                    <Image src={imageSource(image)} alt="" fill unoptimized sizes="80px" />
                  </button>
                ))}
              </div>
            )}

            <div className="product-detail-image-caption">
              <span>Product reference</span><strong>#{product.id}</strong>
            </div>
          </div>

          <div className="product-detail-information">
            <div className="product-detail-eyebrow">
              <span>{product.category?.name ?? collectionLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{product.brand?.name ?? "MotorCarePlus"}</span>
            </div>
            <h1>{product.name}</h1>
            <p className="product-detail-description">
              {product.description || "Quality automotive product selected to help keep your vehicle in great condition."}
            </p>

            <div className="product-detail-price-block">
              <div className="product-detail-price-line">
                <strong>{formatTk(product.price)}</strong>
                {hasDiscount && <del>{formatTk(product.market_price)}</del>}
              </div>
              <span className={`product-detail-stock ${inStock ? "is-available" : "is-unavailable"}`}>
                <span aria-hidden="true" />{inStock ? `${product.stock} available` : "Currently out of stock"}
              </span>
            </div>

            <div className="product-detail-quantity">
              <span>Quantity</span>
              <div className="product-detail-quantity-controls">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  disabled={!inStock || quantity <= 1}
                  onClick={() => setQuantity((current) => Math.max(1, current - 1))}
                >−</button>
                <output aria-live="polite">{quantity}</output>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  disabled={!inStock || quantity >= product.stock}
                  onClick={() => setQuantity((current) => Math.min(product.stock, current + 1))}
                >+</button>
              </div>
              <small>{inStock ? `Maximum ${product.stock}` : "Out of stock"}</small>
            </div>

            <div className="product-detail-actions">
              <AddToCartButton
                productId={product.id}
                productName={product.name}
                quantity={quantity}
                disabled={!inStock}
                demoMode={result.isDemo}
              />
              <Link className="button button-secondary" href={`/${collectionPath}`}>
                Continue shopping
              </Link>
            </div>

            <div className="product-detail-facts">
              <div><span>Vehicle type</span><strong>{vehicleLabel(product.vehicle_type)}</strong></div>
              <div><span>Brand</span><strong>{product.brand?.name ?? "Not specified"}</strong></div>
              <div><span>Category</span><strong>{product.category?.name ?? "Not specified"}</strong></div>
            </div>

            <div className="product-detail-fitment">
              <h2>Vehicle compatibility</h2>
              {models.length ? (
                <div className="product-detail-fitment-tags">
                  {models.map((model) => <span key={model}>{model}</span>)}
                </div>
              ) : (
                <p>Compatibility details are not listed. Please confirm fitment before ordering.</p>
              )}
            </div>
          </div>
        </div>

        <div className="product-detail-assurance">
          <div><span aria-hidden="true">✓</span><p><strong>Vehicle-fit guidance</strong><small>Check compatibility before purchase.</small></p></div>
          <div><span aria-hidden="true">↻</span><p><strong>Helpful support</strong><small>Our team can help with product questions.</small></p></div>
          <div><span aria-hidden="true">⌂</span><p><strong>MotorCarePlus</strong><small>Your vehicle care partner.</small></p></div>
        </div>

        {relatedProducts.length > 0 && (
          <section className="product-detail-related">
            <h2>You may also like</h2>
            <div className="product-detail-related-grid">
              {relatedProducts.map((item) => (
                <Link
                  key={item.id}
                  href={`/${collectionPath}/${item.id}`}
                  className="product-detail-related-card"
                >
                  <div className="product-detail-related-image">
                    {item.image_url ? (
                      <Image src={imageSource(item.image_url)} alt={item.name} fill unoptimized sizes="220px" />
                    ) : <span>MC+</span>}
                  </div>
                  <div className="product-detail-related-info">
                    <small>{item.category?.name ?? collectionLabel}</small>
                    <strong>{item.name}</strong>
                    <span>{formatTk(item.price)}</span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </section>
  );
}
