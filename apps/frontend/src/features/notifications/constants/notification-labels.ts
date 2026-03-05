import { NotificationType } from "@/src/features/notifications/types/notification.types";

export const notificationLabels: Record<NotificationType, string> = {
  [NotificationType.ORDER_CREATED]: "Orden creada",
  [NotificationType.ORDER_STATUS_CHANGED]: "Estado de orden actualizado",
};

export function getNotificationLabel(type: NotificationType | string) {
  return notificationLabels[type as NotificationType] ?? "Notificacion del sistema";
}

