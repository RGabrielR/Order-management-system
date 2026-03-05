export type Product = {
  id: string;
  sku: string;
  name: string;
  description?: string;
  price?: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type Inventory = {
  id: string;
  productId: string;
  stockAvailable: number;
  stockReserved?: number;
  createdAt: string;
  updatedAt: string;
};

export type ProductFilters = {
  query: string;
  stock: "all" | "in" | "out";
  sort: "newest" | "oldest";
};

