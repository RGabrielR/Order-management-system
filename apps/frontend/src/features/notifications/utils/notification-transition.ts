import { NotificationType, type Notification } from "@/src/features/notifications/types/notification.types";

type Transition = {
  previousStatus?: string;
  newStatus?: string;
};

function getOrderId(payload?: Record<string, unknown>) {
  return typeof payload?.orderId === "string" ? payload.orderId : undefined;
}

function getStatus(payload?: Record<string, unknown>) {
  return typeof payload?.status === "string" ? payload.status : undefined;
}

function getPreviousStatus(payload?: Record<string, unknown>) {
  return typeof payload?.previousStatus === "string"
    ? payload.previousStatus
    : undefined;
}

export function buildNotificationTransitions(notifications: Notification[]) {
  const contextByNotificationId = new Map<string, Transition>();
  const lastStatusByOrder = new Map<string, string>();

  const chronological = [...notifications].sort(
    (a, b) =>
      new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
  );

  for (const item of chronological) {
    const orderId = getOrderId(item.payload);

    if (item.type === NotificationType.ORDER_CREATED) {
      const status = getStatus(item.payload) ?? "PENDING";
      if (orderId) {
        lastStatusByOrder.set(orderId, status);
      }
      contextByNotificationId.set(item.id, {
        previousStatus: undefined,
        newStatus: status,
      });
      continue;
    }

    if (item.type === NotificationType.ORDER_STATUS_CHANGED) {
      const newStatus = getStatus(item.payload);
      const previousStatus =
        getPreviousStatus(item.payload) ??
        (orderId ? lastStatusByOrder.get(orderId) : undefined);

      contextByNotificationId.set(item.id, {
        previousStatus,
        newStatus,
      });

      if (orderId && newStatus) {
        lastStatusByOrder.set(orderId, newStatus);
      }
    }
  }

  return contextByNotificationId;
}

