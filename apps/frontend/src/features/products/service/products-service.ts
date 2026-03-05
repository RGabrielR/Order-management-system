import { apiClient } from "@/src/shared/lib/api/api-client";
import type { ApiListResponse, ApiResponse } from "@/src/shared/types/api.types";
import type { Inventory, Product } from "@/src/features/products/types/product.types";

export type CreateProductPayload = {
  sku: string;
  name: string;
  description?: string;
  price?: number;
};

export type UpdateProductPayload = Partial<CreateProductPayload>;

export async function fetchProducts(page = 1, limit = 20, q = "") {
  const { data } = await apiClient.get<ApiListResponse<Product>>("/products", {
    params: { page, limit, q: q || undefined },
  });
  return data;
}

export async function createProduct(payload: CreateProductPayload) {
  const { data } = await apiClient.post<ApiResponse<Product>>("/products", payload);
  return data.data;
}

export async function fetchProductById(id: string) {
  const { data } = await apiClient.get<ApiResponse<Product>>(`/products/${id}`);
  return data.data;
}

export async function updateProduct(id: string, payload: UpdateProductPayload) {
  const { data } = await apiClient.patch<ApiResponse<Product>>(`/products/${id}`, payload);
  return data.data;
}

export async function deleteProduct(id: string) {
  await apiClient.delete(`/products/${id}`);
}

export async function getInventory(productId: string) {
  const { data } = await apiClient.get<ApiResponse<Inventory>>(`/products/${productId}/inventory`);
  return data.data;
}

export async function upsertInventory(productId: string, stockAvailable: number, stockReserved = 0) {
  const { data } = await apiClient.put<ApiResponse<Inventory>>(`/products/${productId}/inventory`, {
    stockAvailable,
    stockReserved,
  });
  return data.data;
}

export async function adjustInventory(productId: string, delta: number) {
  const { data } = await apiClient.post<ApiResponse<Inventory>>(`/products/${productId}/inventory/adjust`, { delta });
  return data.data;
}

