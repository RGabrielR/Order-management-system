export enum NotificationType {
  ORDER_CREATED = "order.created",
  ORDER_STATUS_CHANGED = "order.status_changed",
}

export type Notification = {
  id: string;
  userId: string;
  type: NotificationType;
  payload?: Record<string, unknown>;
  isRead: boolean;
  createdAt: string;
  updatedAt: string;
};

