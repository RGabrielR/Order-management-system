import type { OrderStatus } from "@/src/features/orders/types/order.types";

export const orderStatusLabels: Record<OrderStatus, string> = {
  PENDING: "Pendiente",
  RESERVED: "Reservada",
  PAYMENT_PENDING: "Pago pendiente",
  PAID: "Pagada",
  FULFILLED: "Completada",
  CANCELLED: "Cancelada",
  EXPIRED: "Expirada",
  PAYMENT_FAILED: "Pago fallido",
};

export function getOrderStatusLabel(status: OrderStatus | string) {
  return orderStatusLabels[status as OrderStatus] ?? status;
}

