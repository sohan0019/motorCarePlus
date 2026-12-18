export type HomeService = {
  id: number;
  name: string;
  description?: string | null;
  price?: number | string;
  duration_minutes?: number;
  vehicle_type?: "car" | "bike" | "both";
  category?: { name?: string };
};

export type HomeProduct = {
  id: number;
  name: string;
  description?: string | null;
  price: number | string;
  stock: number;
  image_url?: string | null;
  product_type: "part" | "decoration";
  vehicle_type?: string;
  category?: { id?: number; name?: string };
  brand?: { name?: string };
};

export type HomeCategory = { id: number; name: string };
export type HomeBrand = { id: number; name: string; logo_url?: string | null };
