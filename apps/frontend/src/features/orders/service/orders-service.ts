import { apiClient } from "@/src/shared/lib/api/api-client";
import type { ApiListResponse, ApiResponse } from "@/src/shared/types/api.types";
import type { Order } from "@/src/features/orders/types/order.types";

export type CreateOrderPayload = {
  items: {
    productId: string;
    quantity: number;
  }[];
};

function idempotencyKey() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
}

export async function fetchOrders(page = 1, size = 20) {
  const { data } = await apiClient.get<ApiListResponse<Order>>("/orders", {
    params: { page, size },
  });
  return data;
}

export async function createOrder(payload: CreateOrderPayload) {
  const { data } = await apiClient.post<ApiResponse<Order>>("/orders", payload, {
    headers: {
      "Idempotency-Key": idempotencyKey(),
    },
  });
  return data.data;
}

export async function reserveOrder(orderId: string) {
  const { data } = await apiClient.post<ApiResponse<Order>>(`/orders/${orderId}/reserve`, {}, {
    headers: {
      "Idempotency-Key": idempotencyKey(),
    },
  });
  return data.data;
}

export async function cancelOrder(orderId: string) {
  const { data } = await apiClient.post<ApiResponse<Order>>(`/orders/${orderId}/cancel`);
  return data.data;
}

export async function expireOrder(orderId: string) {
  const { data } = await apiClient.post<ApiResponse<Order>>(`/orders/${orderId}/expire`);
  return data.data;
}

