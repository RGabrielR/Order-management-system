"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { cancelOrder, expireOrder, fetchOrders, reserveOrder } from "@/src/features/orders/service/orders-service";
import { getOrderStatusLabel } from "@/src/features/orders/constants/order-status-labels";
import { formatDate } from "@/src/shared/lib/format";
import { toast } from "sonner";

export function OrdersScreen() {
  const queryClient = useQueryClient();
  const ordersQuery = useQuery({
    queryKey: ["orders", "list"],
    queryFn: () => fetchOrders(1, 50),
  });

  const actionMutation = useMutation({
    mutationFn: async ({ type, orderId }: { type: "reserve" | "cancel" | "expire"; orderId: string }) => {
      if (type === "reserve") return reserveOrder(orderId);
      if (type === "cancel") return cancelOrder(orderId);
      return expireOrder(orderId);
    },
    onSuccess: (order) => {
      toast.success(`Orden ${order.id} actualizada a ${getOrderStatusLabel(order.status)}`);
      queryClient.invalidateQueries({ queryKey: ["orders"] });
    },
  });

  const orders = ordersQuery.data?.data ?? [];

  return (
    <section>
      <h2>Ordenes</h2>
      <p className="subtitle">Listado de ordenes del usuario autenticado.</p>

      <div className="panel-card">
        {ordersQuery.isLoading ? <p>Cargando ordenes...</p> : null}
        {orders.length === 0 ? <p>No hay ordenes para este usuario.</p> : null}
        <ul className="simple-list">
          {orders.map((order) => (
            <li key={order.id}>
              <div>
                <p>
                  <strong>{order.id}</strong>
                </p>
                <p>
                  Estado: {getOrderStatusLabel(order.status)} | {formatDate(order.createdAt)}
                </p>
              </div>
              <div className="actions-row">
                <button type="button" className="secondary-btn" onClick={() => actionMutation.mutate({ type: "reserve", orderId: order.id })}>
                  Reservar
                </button>
                <button type="button" className="secondary-btn" onClick={() => actionMutation.mutate({ type: "cancel", orderId: order.id })}>
                  Cancelar
                </button>
                <button type="button" onClick={() => actionMutation.mutate({ type: "expire", orderId: order.id })}>
                  Expirar
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

