import type { VehicleMake } from "@/types/vehicle";
import type {
  CatalogueBrand,
  CatalogueCategory,
  CatalogueProduct,
  PaginatedProducts,
} from "@/types/product";

export type PartMockFilters = {
  q: string;
  vehicleType: "all" | "car" | "bike";
  fitsModelId: string;
  categoryId: string;
  brandId: string;
  minPrice: string;
  maxPrice: string;
};

export type PartMockSort = "newest" | "price-low" | "price-high" | "name";

export const mockPartCategories: CatalogueCategory[] = [
  { id: 1, name: "Engine Oil", product_type: "part", parent_id: null, is_active: true },
  { id: 2, name: "Filters", product_type: "part", parent_id: null, is_active: true },
  { id: 3, name: "Brakes", product_type: "part", parent_id: null, is_active: true },
  { id: 4, name: "Electrical", product_type: "part", parent_id: null, is_active: true },
  { id: 5, name: "Chain & Sprocket", product_type: "part", parent_id: null, is_active: true },
  { id: 6, name: "Clutch & Transmission", product_type: "part", parent_id: null, is_active: true },
];

export const mockPartBrands: CatalogueBrand[] = [
  { id: 1, name: "Castrol" },
  { id: 2, name: "Mobil" },
  { id: 3, name: "Bosch" },
  { id: 4, name: "Brembo" },
  { id: 5, name: "NGK" },
  { id: 6, name: "Motul" },
  { id: 7, name: "Denso" },
  { id: 8, name: "Shell" },
  { id: 9, name: "Yamaha Genuine" },
  { id: 10, name: "Suzuki Genuine" },
];

export const mockVehicleMakes: VehicleMake[] = [
  {
    id: "make-toyota",
    name: "Toyota",
    vehicle_type: "car",
    models: [
      { id: "model-corolla", name: "Corolla", make_id: "make-toyota" },
      { id: "model-yaris", name: "Yaris", make_id: "make-toyota" },
    ],
  },
  {
    id: "make-honda-car",
    name: "Honda",
    vehicle_type: "car",
    models: [
      { id: "model-civic", name: "Civic", make_id: "make-honda-car" },
      { id: "model-city", name: "City", make_id: "make-honda-car" },
    ],
  },
  {
    id: "make-yamaha",
    name: "Yamaha",
    vehicle_type: "bike",
    models: [
      { id: "model-fz", name: "FZ", make_id: "make-yamaha" },
      { id: "model-r15", name: "R15", make_id: "make-yamaha" },
    ],
  },
  {
    id: "make-suzuki",
    name: "Suzuki",
    vehicle_type: "bike",
    models: [
      { id: "model-gixxer", name: "Gixxer", make_id: "make-suzuki" },
      { id: "model-access", name: "Access 125", make_id: "make-suzuki" },
    ],
  },
];

const mockParts: CatalogueProduct[] = [
  {
    id: 9001,
    name: "Castrol GTX Engine Oil 1L",
    description: "Multi-grade engine oil for everyday driving.",
    price: 850,
    stock: 18,
    image_url: null,
    product_type: "part",
    vehicle_type: "both",
    category: { id: 1, name: "Engine Oil" },
    brand: { id: 1, name: "Castrol" },
    fits_model_ids: ["model-corolla", "model-civic", "model-fz", "model-gixxer"],
    created_at: "2026-12-18T10:00:00.000Z",
  },
  {
    id: 9002,
    name: "Mobil Super 1000 Engine Oil 1L",
    description: "Reliable engine protection for daily use.",
    price: 920,
    stock: 12,
    image_url: null,
    product_type: "part",
    vehicle_type: "both",
    category: { id: 1, name: "Engine Oil" },
    brand: { id: 2, name: "Mobil" },
    fits_model_ids: ["model-corolla", "model-yaris", "model-fz", "model-r15"],
    created_at: "2026-12-17T10:00:00.000Z",
  },
  {
    id: 9003,
    name: "Bosch Premium Oil Filter",
    description: "Replacement oil filter for selected car models.",
    price: 620,
    stock: 24,
    image_url: null,
    product_type: "part",
    vehicle_type: "car",
    category: { id: 2, name: "Filters" },
    brand: { id: 3, name: "Bosch" },
    fits_model_ids: ["model-corolla", "model-civic", "model-city"],
    created_at: "2026-12-16T10:00:00.000Z",
  },
  {
    id: 9004,
    name: "Toyota Corolla Air Filter",
    description: "Engine air filter for cleaner airflow.",
    price: 780,
    stock: 9,
    image_url: null,
    product_type: "part",
    vehicle_type: "car",
    category: { id: 2, name: "Filters" },
    brand: { id: 3, name: "Bosch" },
    fits_model_ids: ["model-corolla", "model-yaris"],
    created_at: "2026-12-15T10:00:00.000Z",
  },
  {
    id: 9005,
    name: "Brembo Front Brake Pad Set",
    description: "Disc brake pads for compatible passenger cars.",
    price: 2450,
    stock: 7,
    image_url: null,
    product_type: "part",
    vehicle_type: "car",
    category: { id: 3, name: "Brakes" },
    brand: { id: 4, name: "Brembo" },
    fits_model_ids: ["model-corolla", "model-civic"],
    created_at: "2026-12-14T10:00:00.000Z",
  },
  {
    id: 9006,
    name: "NGK Standard Spark Plug",
    description: "Consistent ignition performance for motorcycles.",
    price: 390,
    stock: 31,
    image_url: null,
    product_type: "part",
    vehicle_type: "bike",
    category: { id: 4, name: "Electrical" },
    brand: { id: 5, name: "NGK" },
    fits_model_ids: ["model-fz", "model-r15", "model-gixxer"],
    created_at: "2026-12-13T10:00:00.000Z",
  },
  {
    id: 9007,
    name: "Denso Iridium Spark Plug",
    description: "Long-life iridium spark plug for selected vehicles.",
    price: 1150,
    stock: 5,
    image_url: null,
    product_type: "part",
    vehicle_type: "both",
    category: { id: 4, name: "Electrical" },
    brand: { id: 7, name: "Denso" },
    fits_model_ids: ["model-civic", "model-city", "model-r15"],
    created_at: "2026-12-12T10:00:00.000Z",
  },
  {
    id: 9008,
    name: "Motul Motorcycle Chain Lube",
    description: "Chain lubricant for smoother motorcycle operation.",
    price: 680,
    stock: 16,
    image_url: null,
    product_type: "part",
    vehicle_type: "bike",
    category: { id: 5, name: "Chain & Sprocket" },
    brand: { id: 6, name: "Motul" },
    fits_model_ids: ["model-fz", "model-r15", "model-gixxer"],
    created_at: "2026-12-11T10:00:00.000Z",
  },
  {
    id: 9009,
    name: "Yamaha Genuine Brake Shoe",
    description: "Rear brake shoe set for compatible Yamaha bikes.",
    price: 560,
    stock: 0,
    image_url: null,
    product_type: "part",
    vehicle_type: "bike",
    category: { id: 3, name: "Brakes" },
    brand: { id: 9, name: "Yamaha Genuine" },
    fits_model_ids: ["model-fz"],
    created_at: "2026-12-10T10:00:00.000Z",
  },
  {
    id: 9010,
    name: "Shell Advance AX7 1L",
    description: "Motorcycle engine oil for everyday riding.",
    price: 790,
    stock: 14,
    image_url: null,
    product_type: "part",
    vehicle_type: "bike",
    category: { id: 1, name: "Engine Oil" },
    brand: { id: 8, name: "Shell" },
    fits_model_ids: ["model-fz", "model-r15", "model-gixxer", "model-access"],
    created_at: "2026-12-09T10:00:00.000Z",
  },
  {
    id: 9011,
    name: "Bosch H4 Headlight Bulb",
    description: "Replacement headlight bulb for selected cars.",
    price: 470,
    stock: 20,
    image_url: null,
    product_type: "part",
    vehicle_type: "car",
    category: { id: 4, name: "Electrical" },
    brand: { id: 3, name: "Bosch" },
    fits_model_ids: ["model-corolla", "model-yaris", "model-city"],
    created_at: "2026-12-08T10:00:00.000Z",
  },
  {
    id: 9012,
    name: "Suzuki Gixxer Clutch Plate Set",
    description: "Replacement clutch plate set for Suzuki Gixxer.",
    price: 1850,
    stock: 4,
    image_url: null,
    product_type: "part",
    vehicle_type: "bike",
    category: { id: 6, name: "Clutch & Transmission" },
    brand: { id: 10, name: "Suzuki Genuine" },
    fits_model_ids: ["model-gixxer"],
    created_at: "2026-12-07T10:00:00.000Z",
  },
];

export function getMockPartsPage(
  filters: PartMockFilters,
  page: number,
  pageSize: number,
  sort: PartMockSort,
): PaginatedProducts {
  const query = filters.q.trim().toLocaleLowerCase();
  const minimum = filters.minPrice.trim() ? Number(filters.minPrice) : undefined;
  const maximum = filters.maxPrice.trim() ? Number(filters.maxPrice) : undefined;

  const filtered = mockParts.filter((product) => {
    const searchable = [
      product.name,
      product.description ?? "",
      product.brand?.name ?? "",
      product.category?.name ?? "",
    ].join(" ").toLocaleLowerCase();
    const price = Number(product.price);
    const vehicleMatches = filters.vehicleType === "all"
      || product.vehicle_type === "both"
      || product.vehicle_type === filters.vehicleType;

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
  return {
    data: filtered.slice(offset, offset + pageSize),
    total: filtered.length,
    limit: pageSize,
    offset,
  };
}

export function getMockPartById(id: number): CatalogueProduct | null {
  return mockParts.find((product) => product.id === id) ?? null;
}
export function getRelatedMockParts(id: number, limit = 4): CatalogueProduct[] {
  const current = mockParts.find((item) => item.id === id);
  const candidates = mockParts.filter((item) => item.id !== id);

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
