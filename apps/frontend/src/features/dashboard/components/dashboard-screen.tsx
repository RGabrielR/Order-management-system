"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchProducts } from "@/src/features/products/service/products-service";
import { fetchNotifications } from "@/src/features/notifications/service/notifications-service";
import { fetchOrders } from "@/src/features/orders/service/orders-service";
import { getNotificationDescription } from "@/src/features/notifications/utils/notification-descriptions";
import { getNotificationLabel } from "@/src/features/notifications/constants/notification-labels";
import { buildNotificationTransitions } from "@/src/features/notifications/utils/notification-transition";

export function DashboardScreen() {
  const productsQuery = useQuery({
    queryKey: ["products", "dashboard"],
    queryFn: () => fetchProducts(1, 100, ""),
  });

  const notificationsQuery = useQuery({
    queryKey: ["notifications", "dashboard"],
    queryFn: () => fetchNotifications(5),
  });

  const ordersQuery = useQuery({
    queryKey: ["orders", "dashboard"],
    queryFn: () => fetchOrders(1, 100),
  });

  const orders = ordersQuery.data?.data ?? [];
  const confirmed = orders.filter((order) => order.status === "RESERVED").length;
  const rejected = orders.filter((order) => ["CANCELLED", "EXPIRED", "PAYMENT_FAILED"].includes(order.status)).length;
  const recentNotifications = notificationsQuery.data ?? [];
  const transitions = buildNotificationTransitions(recentNotifications);

  return (
    <section>
      <h2>Vista general</h2>
      <p className="subtitle">Resumen operativo de productos, órdenes y eventos.</p>

      <div className="kpi-grid">
        <article className="kpi-card">
          <h3>Total productos</h3>
          <strong>{productsQuery.data?.pagination?.count ?? 0}</strong>
        </article>
        <article className="kpi-card">
          <h3>Ordenes reservadas</h3>
          <strong>{confirmed}</strong>
        </article>
        <article className="kpi-card">
          <h3>Ordenes canceladas/expiradas</h3>
          <strong>{rejected}</strong>
        </article>
      </div>

      <article className="panel-card">
        <h3>Notificaciones recientes</h3>
        {notificationsQuery.isLoading ? <p>Cargando...</p> : null}
        <ul className="simple-list">
          {recentNotifications.map((item) => (
            <li key={item.id}>
              <div>
                <p>
                  <strong>{getNotificationLabel(item.type)}</strong>
                </p>
                <p>
                  {getNotificationDescription(
                    item.type,
                    item.payload,
                    transitions.get(item.id),
                  )}
                </p>
              </div>
              <small>{new Date(item.createdAt).toLocaleString("es-AR")}</small>
            </li>
          ))}
        </ul>
      </article>
    </section>
  );
}

