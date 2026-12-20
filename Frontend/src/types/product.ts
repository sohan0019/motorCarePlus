import type { VehicleType } from "@/types/vehicle";

export type ProductType = "part" | "decoration";
export type ProductVehicleType = VehicleType | "both";

export type CatalogueProduct = {
  id: number;
  name: string;
  description?: string | null;
  price: number | string;
  market_price?: number | string | null;
  stock: number;
  image_url?: string | null;
  gallery_images?: string[];
  product_type: ProductType;
  vehicle_type: ProductVehicleType;
  category?: { id?: number; name?: string };
  brand?: { id?: number; name?: string };
  fits_model_ids?: string[];
  compatible_models?: Array<{ id?: number | string; name: string; make?: { id?: number; name: string } }>;
  created_at?: string;
};

export type CatalogueCategory = {
  id: number;
  name: string;
  product_type: ProductType;
  parent_id: number | null;
  is_active: boolean;
};

export type CatalogueBrand = {
  id: number;
  name: string;
  logo_url?: string | null;
};

export type PaginatedProducts = {
  data: CatalogueProduct[];
  total: number;
  limit: number;
  offset: number;
};
