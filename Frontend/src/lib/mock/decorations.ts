import type { CatalogueBrand, CatalogueCategory, CatalogueProduct, PaginatedProducts } from "@/types/product";
import { mockVehicleMakes } from "@/lib/mock/parts";
import type { VehicleMake } from "@/types/vehicle";

export type DecorationMockFilters = {
  q: string;
  vehicleType: "all" | "car" | "bike";
  fitsModelId: string;
  categoryId: string;
  brandId: string;
  minPrice: string;
  maxPrice: string;
};

export type DecorationMockSort = "newest" | "price-low" | "price-high" | "name";

export const mockDecorationCategories: CatalogueCategory[] = [
  { id: 101, name: "Interior Accessories", product_type: "decoration", parent_id: null, is_active: true },
  { id: 102, name: "Exterior Styling", product_type: "decoration", parent_id: null, is_active: true },
  { id: 103, name: "Lighting", product_type: "decoration", parent_id: null, is_active: true },
  { id: 104, name: "Seat & Comfort", product_type: "decoration", parent_id: null, is_active: true },
  { id: 105, name: "Protection", product_type: "decoration", parent_id: null, is_active: true },
  { id: 106, name: "Bike Accessories", product_type: "decoration", parent_id: null, is_active: true },
];

export const mockDecorationBrands: CatalogueBrand[] = [
  { id: 101, name: "AutoStyle" },
  { id: 102, name: "RoadPro" },
  { id: 103, name: "Lumina" },
  { id: 104, name: "ComfortPlus" },
  { id: 105, name: "MotoCraft" },
  { id: 106, name: "UrbanRide" },
];

export const decorationVehicleMakes: VehicleMake[] = mockVehicleMakes;

const mockDecorations: CatalogueProduct[] = [
  {
    id: 9201, name: "Premium Leather Steering Cover", description: "Soft-grip steering cover with a stitched finish.",
    price: 1250, market_price: 1450, stock: 18, image_url: null, product_type: "decoration", vehicle_type: "car",
    category: { id: 101, name: "Interior Accessories" }, brand: { id: 101, name: "AutoStyle" },
    fits_model_ids: ["model-corolla", "model-yaris", "model-civic", "model-city"], created_at: "2026-12-19T10:00:00.000Z",
  },
  {
    id: 9202, name: "Universal Dashboard Mat", description: "Non-slip dashboard mat to keep small items in place.",
    price: 480, market_price: 550, stock: 32, image_url: null, product_type: "decoration", vehicle_type: "car",
    category: { id: 101, name: "Interior Accessories" }, brand: { id: 102, name: "RoadPro" },
    fits_model_ids: ["model-corolla", "model-yaris", "model-civic", "model-city"], created_at: "2026-12-18T10:00:00.000Z",
  },
  {
    id: 9203, name: "LED Ambient Interior Light Kit", description: "Multi-colour cabin lighting with adjustable brightness.",
    price: 1850, market_price: 2100, stock: 11, image_url: null, product_type: "decoration", vehicle_type: "car",
    category: { id: 103, name: "Lighting" }, brand: { id: 103, name: "Lumina" },
    fits_model_ids: ["model-corolla", "model-civic", "model-city"], created_at: "2026-12-17T10:00:00.000Z",
  },
  {
    id: 9204, name: "Waterproof Car Seat Cover Set", description: "Easy-clean seat covers for everyday protection.",
    price: 3200, market_price: 3600, stock: 8, image_url: null, product_type: "decoration", vehicle_type: "car",
    category: { id: 104, name: "Seat & Comfort" }, brand: { id: 104, name: "ComfortPlus" },
    fits_model_ids: ["model-corolla", "model-yaris", "model-civic", "model-city"], created_at: "2026-12-16T10:00:00.000Z",
  },
  {
    id: 9205, name: "Chrome Door Handle Trim", description: "Subtle exterior trim with a polished chrome finish.",
    price: 980, market_price: 1150, stock: 15, image_url: null, product_type: "decoration", vehicle_type: "car",
    category: { id: 102, name: "Exterior Styling" }, brand: { id: 101, name: "AutoStyle" },
    fits_model_ids: ["model-corolla", "model-yaris"], created_at: "2026-12-15T10:00:00.000Z",
  },
  {
    id: 9206, name: "Car Floor Mat Set", description: "All-weather floor mats with a textured anti-slip base.",
    price: 1650, market_price: 1850, stock: 24, image_url: null, product_type: "decoration", vehicle_type: "car",
    category: { id: 105, name: "Protection" }, brand: { id: 102, name: "RoadPro" },
    fits_model_ids: ["model-corolla", "model-yaris", "model-civic", "model-city"], created_at: "2026-12-14T10:00:00.000Z",
  },
  {
    id: 9207, name: "Motorcycle Bar-End Mirror Pair", description: "Compact mirrors with a durable metal housing.",
    price: 1450, market_price: 1650, stock: 13, image_url: null, product_type: "decoration", vehicle_type: "bike",
    category: { id: 106, name: "Bike Accessories" }, brand: { id: 105, name: "MotoCraft" },
    fits_model_ids: ["model-fz", "model-r15", "model-gixxer"], created_at: "2026-12-13T10:00:00.000Z",
  },
  {
    id: 9208, name: "Motorcycle Tank Pad", description: "Scratch-resistant tank protector with a clean finish.",
    price: 620, market_price: 750, stock: 29, image_url: null, product_type: "decoration", vehicle_type: "bike",
    category: { id: 105, name: "Protection" }, brand: { id: 106, name: "UrbanRide" },
    fits_model_ids: ["model-fz", "model-r15", "model-gixxer"], created_at: "2026-12-12T10:00:00.000Z",
  },
  {
    id: 9209, name: "LED Motorcycle Indicator Set", description: "Compact amber LED indicators for a modern look.",
    price: 890, market_price: 1050, stock: 0, image_url: null, product_type: "decoration", vehicle_type: "bike",
    category: { id: 103, name: "Lighting" }, brand: { id: 103, name: "Lumina" },
    fits_model_ids: ["model-fz", "model-r15", "model-gixxer", "model-access"], created_at: "2026-12-11T10:00:00.000Z",
  },
  {
    id: 9210, name: "Premium Bike Seat Cushion", description: "Comfort cushion designed for longer rides.",
    price: 1150, market_price: 1350, stock: 7, image_url: null, product_type: "decoration", vehicle_type: "bike",
    category: { id: 104, name: "Seat & Comfort" }, brand: { id: 104, name: "ComfortPlus" },
    fits_model_ids: ["model-fz", "model-r15", "model-gixxer", "model-access"], created_at: "2026-12-10T10:00:00.000Z",
  },
  {
    id: 9211, name: "Universal Sun Shade", description: "Foldable windshield shade to reduce cabin heat.",
    price: 750, market_price: 900, stock: 19, image_url: null, product_type: "decoration", vehicle_type: "car",
    category: { id: 105, name: "Protection" }, brand: { id: 102, name: "RoadPro" },
    fits_model_ids: ["model-corolla", "model-yaris", "model-civic", "model-city"], created_at: "2026-12-09T10:00:00.000Z",
  },
  {
    id: 9212, name: "Reflective Rim Tape Kit", description: "Weather-resistant reflective strips for motorcycle rims.",
    price: 350, market_price: 420, stock: 41, image_url: null, product_type: "decoration", vehicle_type: "bike",
    category: { id: 102, name: "Exterior Styling" }, brand: { id: 106, name: "UrbanRide" },
    fits_model_ids: ["model-fz", "model-r15", "model-gixxer", "model-access"], created_at: "2026-12-08T10:00:00.000Z",
  },
];

export function getMockDecorationsPage(
  filters: DecorationMockFilters,
  page: number,
  pageSize: number,
  sort: DecorationMockSort,
): PaginatedProducts {
  const query = filters.q.trim().toLocaleLowerCase();
  const minimum = filters.minPrice.trim() ? Number(filters.minPrice) : undefined;
  const maximum = filters.maxPrice.trim() ? Number(filters.maxPrice) : undefined;

  const filtered = mockDecorations.filter((product) => {
    const searchable = [product.name, product.description ?? "", product.brand?.name ?? "", product.category?.name ?? ""].join(" ").toLocaleLowerCase();
    const price = Number(product.price);
    const vehicleMatches = filters.vehicleType === "all" || product.vehicle_type === "both" || product.vehicle_type === filters.vehicleType;

    return searchable.includes(query)
      && vehicleMatches
      && (!filters.fitsModelId || product.fits_model_ids?.includes(filters.fitsModelId) === true)
      && (!filters.categoryId || String(product.category?.id ?? "") === filters.categoryId)
      && (!filters.brandId || String(product.brand?.id ?? "") === filters.brandId)
      && (minimum === undefined || price >= minimum)
      && (maximum === undefined || price <= maximum);
  });

  filtered.sort((left, right) => {
    if (sort === "price-low") return Number(left.price) - Number(right.price);
    if (sort === "price-high") return Number(right.price) - Number(left.price);
    if (sort === "name") return left.name.localeCompare(right.name);
    return (right.created_at ?? "").localeCompare(left.created_at ?? "");
  });

  const offset = page * pageSize;
  return { data: filtered.slice(offset, offset + pageSize), total: filtered.length, limit: pageSize, offset };
}

export function getMockDecorationById(id: number): CatalogueProduct | null {
  return mockDecorations.find((product) => product.id === id) ?? null;
}
export function getRelatedMockDecorations(
  id: number,
  limit = 4,
): CatalogueProduct[] {
  const current = mockDecorations.find((item) => item.id === id);
  const candidates = mockDecorations.filter((item) => item.id !== id);

  if (!current) return candidates.slice(0, limit);

  return candidates
    .sort((a, b) => {
      const scoreA =
        Number(a.category?.id === current.category?.id) +
        Number(a.vehicle_type === current.vehicle_type);

      const scoreB =
        Number(b.category?.id === current.category?.id) +
        Number(b.vehicle_type === current.vehicle_type);

      return scoreB - scoreA;
    })
    .slice(0, limit);
}