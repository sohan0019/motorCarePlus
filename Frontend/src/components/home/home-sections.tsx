"use client";

import Image from "next/image";
import Link from "next/link";
import { useHomeData } from "@/components/home/home-data-provider";
import { AddToCartButton } from "@/components/home/add-to-cart-button";
import { formatCurrency } from "@/lib/utils/format";
import type { HomeCategory, HomeProduct, HomeService } from "@/types/home";

const howItWorks = [
  ["01", "Save your vehicle", "Choose the make and model of your car or bike."],
  ["02", "Pick a service", "See the price, duration and what is included."],
  ["03", "Choose a free slot", "Only times with a free bay are offered."],
  ["04", "Order parts", "Add items to your cart and check out."],
];

function getImageSource(value: string) {
  if (/^https?:\/\//i.test(value)) {
    try {
      const url = new URL(value);
      if (url.pathname.startsWith("/uploads/")) return `/api${url.pathname}${url.search}`;
      return value;
    } catch { return value; }
  }
  return `/api/${value.replace(/^\/+/, "")}`;
}

function ProductGrid({ products, type, loading, error }: { products: HomeProduct[]; type: "part" | "decoration"; loading: boolean; error?: string }) {
  const fallback = type === "part" ? "Browse our spare parts" : "Explore accessories for your ride";
  if (loading) return <div className="home-empty card" role="status"><p>Loading {type === "part" ? "spare parts" : "decorations"} from the catalogue…</p></div>;
  if (error) return <div className="home-empty card home-data-error" role="status"><p>Could not load this catalogue: {error}</p><Link className="text-link" href={type === "part" ? "/parts" : "/decorations"}>Open shop →</Link></div>;
  return products.length ? <div className="home-product-grid">{products.slice(0, 4).map((product) => <article className="home-product-card" key={product.id}>
    <Link className="home-product-link" href={`/${type === "part" ? "parts" : "decorations"}/${product.id}`}>
      <div className="home-product-image">{product.image_url ? <Image src={getImageSource(product.image_url)} alt={product.name} fill sizes="(max-width: 700px) 80vw, 24vw" unoptimized /> : <span>Product photo</span>}</div>
      <div className="home-product-info"><h3>{product.name}</h3><p>{[product.brand?.name, product.category?.name].filter(Boolean).join(" · ") || "Vehicle product"}</p><div><strong>{formatCurrency(product.price)}</strong><small className={product.stock > 0 ? "in-stock" : "out-of-stock"}>{product.stock > 0 ? "In stock" : "Out of stock"}</small></div></div>
    </Link>
    <div className="home-product-action"><AddToCartButton productId={product.id} productName={product.name} disabled={product.stock < 1} /></div>
  </article>)}</div> : <div className="home-empty card"><p>{fallback}. No products are currently listed.</p><Link className="text-link" href={type === "part" ? "/parts" : "/decorations"}>View all <span aria-hidden="true">→</span></Link></div>;
}

function ServiceGrid({ services, loading, error }: { services: HomeService[]; loading: boolean; error?: string }) {
  if (loading) return <div className="home-empty card" role="status"><p>Loading services from the catalogue…</p></div>;
  if (error) return <div className="home-empty card home-data-error" role="status"><p>Could not load services: {error}</p><Link className="text-link" href="/services">Open services →</Link></div>;
  return services.length ? <div className="home-service-grid">{services.slice(0, 4).map((service) => <article className="home-service-card card" key={service.id}>
    <div className="service-card-meta"><span className="pill">{service.vehicle_type === "bike" ? "Bike" : service.vehicle_type === "both" ? "Car & Bike" : "Car"}</span><span className="service-category">{service.category?.name ?? "Service"}</span></div><h3>{service.name}</h3><p>{service.duration_minutes ? `Duration ${service.duration_minutes} minutes` : "Professional vehicle care"}</p><div className="service-card-bottom"><strong>{service.price === undefined ? "Check price" : formatCurrency(service.price)}</strong><Link className="button button-accent" href={`/book?service_id=${service.id}`}>Book</Link></div>
  </article>)}</div> : <div className="home-empty card"><p>Services will appear here when they’re available.</p><Link className="text-link" href="/services">View all services →</Link></div>;
}

export function HomeSections() {
  const { services, parts, decorations, partCategories, decorationCategories, brands, loading, errors } = useHomeData();
  return <>
    <section className="container page-section home-vehicle-section"><h2 className="section-heading">Shop by vehicle</h2><div className="home-vehicle-grid">
      {(["Car", "Bike"] as const).map((name) => <article className="card home-vehicle-card" key={name}><h3>{name}</h3><p>Services, parts and decorations for {name.toLowerCase() === "car" ? "cars" : "bikes"}.</p><div><Link href={`/services?vehicle_type=${name.toLowerCase()}`}>Services</Link><span>·</span><Link href={`/parts?vehicle_type=${name.toLowerCase()}`}>Parts</Link><span>·</span><Link href={`/decorations?vehicle_type=${name.toLowerCase()}`}>Decorations</Link></div></article>)}
    </div></section>
    <section className="container page-section home-section"><div className="section-topline"><h2 className="section-heading">Popular services</h2><Link className="text-link" href="/services">View all services →</Link></div><ServiceGrid services={services} loading={loading.services} error={errors.services} /></section>
    <section className="home-product-band"><div className="container page-section home-section"><div className="section-topline"><div><h2 className="section-heading">Spare parts</h2><div className="category-pills">{partCategories.slice(0, 6).map((category: HomeCategory) => <Link href={`/parts?category_id=${category.id}`} key={category.id}>{category.name}</Link>)}</div>{errors.partCategories ? <small className="home-data-error">Categories could not be loaded.</small> : null}</div><Link className="text-link" href="/parts">View all parts →</Link></div><ProductGrid products={parts} type="part" loading={loading.parts || loading.partCategories} error={errors.parts} /></div></section>
    <section className="container page-section home-section"><div className="section-topline"><div><h2 className="section-heading">Decorations &amp; accessories</h2><div className="category-pills">{decorationCategories.slice(0, 6).map((category: HomeCategory) => <Link href={`/decorations?category_id=${category.id}`} key={category.id}>{category.name}</Link>)}</div>{errors.decorationCategories ? <small className="home-data-error">Categories could not be loaded.</small> : null}</div><Link className="text-link" href="/decorations">View all decorations →</Link></div><ProductGrid products={decorations} type="decoration" loading={loading.decorations || loading.decorationCategories} error={errors.decorations} /></section>
    <section className="container page-section home-section"><h2 className="section-heading">How it works</h2><div className="how-grid">{howItWorks.map(([number, title, description]) => <article className="card how-card" key={number}><b>{number}</b><h3>{title}</h3><p>{description}</p></article>)}</div></section>
    {loading.brands ? <section className="container page-section home-section"><h2 className="section-heading">Brands we stock</h2><p className="home-empty card" role="status">Loading brands…</p></section> : brands.length ? <section className="container page-section home-section"><h2 className="section-heading">Brands we stock</h2><div className="category-pills brand-pills">{brands.slice(0, 8).map((brand) => <span key={brand.id}>{brand.name}</span>)}</div></section> : errors.brands ? <section className="container page-section home-section"><h2 className="section-heading">Brands we stock</h2><p className="home-empty card home-data-error">Could not load brands: {errors.brands}</p></section> : null}
    <section className="container page-section home-section"><h2 className="section-heading">Questions</h2><div className="questions-grid"><article className="card"><h3>Do I need an account to book?</h3><p>Yes. Sign in to save your vehicle, pick a slot and confirm a booking.</p></article><article className="card"><h3>Can I cancel a booking?</h3><p>You can manage eligible bookings from your account.</p></article><article className="card"><h3>How do I know a part fits?</h3><p>Product listings include vehicle compatibility details.</p></article></div></section>
    <section className="home-cta"><div className="container"><h2>Ready for your next service?</h2><p>Create an account and book in minutes.</p><div><Link className="button button-accent" href="/register">Create an account</Link><Link className="button hero-secondary" href="/login">Log in</Link></div></div></section>
  </>;
}
