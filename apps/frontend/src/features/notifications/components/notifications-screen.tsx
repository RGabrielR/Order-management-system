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
import { formatAgo } from "@/src/shared/lib/format";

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
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });

  const markAllMutation = useMutation({
    mutationFn: () => markAllNotificationsAsRead(),
    onSuccess: () => {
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
    <>
      <header className="page-head">
        <h1>Actividad</h1>
        <button type="button" className="btn quiet" disabled={markAllMutation.isPending || unreadCount === 0} onClick={() => markAllMutation.mutate()}>
          {unreadCount ? `Marcar ${unreadCount} como leídas` : "Todo leído"}
        </button>
      </header>

      <div className="toolbar">
        <select aria-label="Tipo de evento" value={typeFilter} onChange={(event) => setTypeFilter(event.target.value as typeof typeFilter)}>
          <option value="all">Todos los eventos</option>
          {Object.values(NotificationType).map((type) => (
            <option key={type} value={type}>{getNotificationLabel(type)}</option>
          ))}
        </select>
        <select aria-label="Lectura" value={readFilter} onChange={(event) => setReadFilter(event.target.value as typeof readFilter)}>
          <option value="all">Leídos y sin leer</option>
          <option value="unread">Sin leer</option>
          <option value="read">Leídos</option>
        </select>
      </div>

      <section className="card">
        {query.isSuccess && visible.length === 0 ? <p className="empty">No hay eventos con ese filtro.</p> : null}
        <ul className="rows">
          {visible.map(({ item, transition }) => (
            <li key={item.id} className={item.isRead ? "read" : "unread"}>
              <div className="grow">
                <b>{getNotificationDescription(item.type, item.payload, transition)}</b>
                <small>{formatAgo(item.createdAt)}</small>
              </div>
              {item.isRead ? null : (
                <button type="button" className="btn quiet small" disabled={markOneMutation.isPending} onClick={() => markOneMutation.mutate(item.id)}>
                  Marcar leída
                </button>
              )}
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
