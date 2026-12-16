"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { clientFetch } from "@/lib/api/client";
import { formatCurrency } from "@/lib/utils/format";

type Product = { id: number; name: string; price: number | string; image_url?: string | null; product_type?: "part" | "decoration"; vehicle_type?: string; brand?: { name?: string } };

export function FeaturedProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  useEffect(() => { clientFetch<{ data: Product[] }>("products?limit=4&sort_by=created_at&sort_order=desc").then((result) => setProducts(Array.isArray(result?.data) ? result.data : [])).catch(() => setProducts([])); }, []);
  return <section className="product-band"><div className="container page-section"><div className="section-topline"><div><p className="eyebrow">THE RIGHT FIT</p><h2 className="section-heading">Parts and useful extras</h2><p className="muted">Browse products picked for everyday driving.</p></div><Link className="text-link" href="/parts">Explore the shop <span aria-hidden="true">→</span></Link></div>
    {products.length ? <div className="product-grid">{products.map((product) => <Link className="product-tile" href={`/${product.product_type === "decoration" ? "decorations" : "parts"}/${product.id}`} key={product.id}><div className="product-image">{product.image_url ? <Image src={product.image_url} alt="" fill sizes="(max-width: 700px) 70vw, 25vw" /> : <span aria-hidden="true">✦</span>}</div><div className="product-tile-copy"><small>{product.brand?.name ?? (product.product_type === "decoration" ? "ACCESSORY" : "PART")}</small><h3>{product.name}</h3><strong>{formatCurrency(product.price)}</strong></div></Link>)}</div> : <div className="product-empty card"><span className="product-empty-icon">✦</span><div><h3>Find something for the road ahead</h3><p className="muted">Explore parts and accessories for your vehicle.</p></div><Link className="button button-secondary" href="/parts">Browse products</Link></div>}
  </div></section>;
}
