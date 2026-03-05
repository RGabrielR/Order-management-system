import { apiClient } from "@/src/shared/lib/api/api-client";
import type { ApiListResponse, ApiResponse } from "@/src/shared/types/api.types";
import type { Notification } from "@/src/features/notifications/types/notification.types";

export async function fetchNotifications(limit = 20) {
  const { data } = await apiClient.get<ApiListResponse<Notification>>("/notifications", {
    params: { limit },
  });
  return data.data;
}

export async function markNotificationAsRead(notificationId: string) {
  const { data } = await apiClient.patch<ApiResponse<Notification>>(
    `/notifications/${notificationId}/read`,
  );
  return data.data;
}

export async function markAllNotificationsAsRead() {
  const { data } = await apiClient.patch<ApiResponse<{ updatedCount: number }>>(
    "/notifications/read-all",
  );
  return data.data;
}

