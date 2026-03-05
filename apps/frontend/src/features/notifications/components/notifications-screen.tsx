"use client";

import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  fetchNotifications,
  markAllNotificationsAsRead,
  markNotificationAsRead,
} from "@/src/features/notifications/service/notifications-service";
import { NotificationType } from "@/src/features/notifications/types/notification.types";
import { getNotificationDescription } from "@/src/features/notifications/utils/notification-descriptions";
import { getNotificationLabel } from "@/src/features/notifications/constants/notification-labels";
import { buildNotificationTransitions } from "@/src/features/notifications/utils/notification-transition";
import { formatDate } from "@/src/shared/lib/format";
import { toast } from "sonner";

export function NotificationsScreen() {
  const queryClient = useQueryClient();
  const [typeFilter, setTypeFilter] = useState<"all" | NotificationType>("all");
  const [readFilter, setReadFilter] = useState<"all" | "read" | "unread">("all");

  const query = useQuery({
    queryKey: ["notifications", "page"],
    queryFn: () => fetchNotifications(50),
    refetchInterval: 20_000,
  });

  const markOneMutation = useMutation({
    mutationFn: (notificationId: string) => markNotificationAsRead(notificationId),
    onSuccess: () => {
      toast.success("Notificacion marcada como leida");
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });

  const markAllMutation = useMutation({
    mutationFn: () => markAllNotificationsAsRead(),
    onSuccess: (result) => {
      toast.success(`Notificaciones marcadas: ${result.updatedCount}`);
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });

  const unreadCount = (query.data ?? []).filter((item) => !item.isRead).length;

  const visible = useMemo(() => {
    const transitions = buildNotificationTransitions(query.data ?? []);

    return (query.data ?? []).filter((item) => {
      const byType = typeFilter === "all" ? true : item.type === typeFilter;
      const byRead = readFilter === "all" ? true : readFilter === "read" ? item.isRead : !item.isRead;
      return byType && byRead;
    }).map((item) => ({
      item,
      transition: transitions.get(item.id),
    }));
  }, [query.data, readFilter, typeFilter]);

  return (
    <section>
      <h2>Notificaciones</h2>
      <p className="subtitle">Actualizacion automatica cada 20 segundos.</p>

      <div className="filter-row">
        <select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value as typeof typeFilter)}>
          <option value="all">Todos los tipos</option>
          <option value={NotificationType.ORDER_CREATED}>
            {getNotificationLabel(NotificationType.ORDER_CREATED)}
          </option>
          <option value={NotificationType.ORDER_STATUS_CHANGED}>
            {getNotificationLabel(NotificationType.ORDER_STATUS_CHANGED)}
          </option>
        </select>
        <select value={readFilter} onChange={(event) => setReadFilter(event.target.value as typeof readFilter)}>
          <option value="all">Todos</option>
          <option value="read">Leidas</option>
          <option value="unread">No leidas</option>
        </select>
      </div>

      <div className="panel-card">
        <div className="notifications-actions-row">
          <p>Sin leer: {unreadCount}</p>
          <button
            type="button"
            className="secondary-btn"
            disabled={markAllMutation.isPending || unreadCount === 0}
            onClick={() => markAllMutation.mutate()}
          >
            {markAllMutation.isPending ? "Marcando..." : "Marcar todas como leidas"}
          </button>
        </div>
        {query.isLoading ? <p>Cargando...</p> : null}
        <ul className="simple-list">
          {visible.map(({ item, transition }) => (
            <li key={item.id}>
              <div>
                <p>
                  <strong>{getNotificationLabel(item.type)}</strong>
                </p>
                <p>{getNotificationDescription(item.type, item.payload, transition)}</p>
                <p>{formatDate(item.createdAt)}</p>
              </div>
              <div className="notifications-item-actions">
                <span>{item.isRead ? "Leida" : "Pendiente"}</span>
                {!item.isRead ? (
                  <button
                    type="button"
                    className="secondary-btn"
                    disabled={markOneMutation.isPending}
                    onClick={() => markOneMutation.mutate(item.id)}
                  >
                    Marcar como leida
                  </button>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

