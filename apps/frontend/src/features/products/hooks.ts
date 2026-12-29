import { useQuery } from "@tanstack/react-query";
import { fetchProducts, getInventory } from "@/src/features/products/service/products-service";
import type { Product } from "@/src/features/products/types/product.types";

/** At or below this many available units, a product needs restocking. */
export const LOW_STOCK = 5;

export type StockLevel = "ok" | "low" | "out";
export type StockedProduct = Product & { available: number; reserved: number; level: StockLevel };

export function stockLevel(available: number): StockLevel {
  if (available <= 0) return "out";
  return available <= LOW_STOCK ? "low" : "ok";
}

export function useStock(search = "") {
  return useQuery({
    queryKey: ["products", "stock", search],
    placeholderData: (previous) => previous,
    queryFn: async (): Promise<StockedProduct[]> => {
      const { data } = await fetchProducts(1, 100, search);
      return Promise.all(
        data.map(async (product) => {
          const inventory = await getInventory(product.id).catch(() => null);
          const available = inventory?.stockAvailable ?? 0;
          return { ...product, available, reserved: inventory?.stockReserved ?? 0, level: stockLevel(available) };
        }),
      );
    },
  });
}
