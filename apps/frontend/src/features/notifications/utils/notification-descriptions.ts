import { NotificationType } from "@/src/features/notifications/types/notification.types";
import { orderCode } from "@/src/shared/lib/format";
import { getOrderStatusLabel } from "@/src/features/orders/constants/order-status-labels";

type NotificationPayload = {
  orderId?: string;
  status?: string;
};

function asPayload(payload?: Record<string, unknown>): NotificationPayload {
  return {
    orderId:
      typeof payload?.orderId === "string" ? payload.orderId : undefined,
    status: typeof payload?.status === "string" ? payload.status : undefined,
  };
}

export function getNotificationDescription(
  type: NotificationType | string,
  payload?: Record<string, unknown>,
  transition?: {
    previousStatus?: string;
    newStatus?: string;
  },
) {
  const parsed = asPayload(payload);
  const orderId = parsed.orderId ? `La orden ${orderCode(parsed.orderId)}` : "La orden";

  if (type === NotificationType.ORDER_CREATED) {
    return `${orderId} fue creada. Quedó pendiente de reserva de stock.`;
  }

  if (type === NotificationType.ORDER_STATUS_CHANGED) {
    const status = transition?.newStatus ?? parsed.status ?? "";
    const previousStatus = transition?.previousStatus;

    if (previousStatus && status) {
      return `${orderId} cambió de ${getOrderStatusLabel(previousStatus)} a ${getOrderStatusLabel(status)}.`;
    }

    if (status === "RESERVED") {
      return `${orderId} fue reservada. El inventario quedó comprometido para esta compra.`;
    }

    if (status === "CANCELLED" || status === "EXPIRED") {
      return `${orderId} cambió a ${getOrderStatusLabel(status).toLowerCase()}. El stock reservado fue liberado.`;
    }

    return `${orderId} cambió a estado ${getOrderStatusLabel(status)}.`;
  }

  return "Se registró una notificación del sistema.";
}

