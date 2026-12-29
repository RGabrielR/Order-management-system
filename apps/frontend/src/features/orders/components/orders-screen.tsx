"use client";

import { useState } from "react";
import { OrderItems } from "@/src/features/orders/components/order-items";
import { isOverdue, ReservationClock } from "@/src/features/orders/components/reservation-clock";
import { getOrderStatusLabel } from "@/src/features/orders/constants/order-status-labels";
import { useNow, useOrderAction, useOrders } from "@/src/features/orders/hooks";
import { useStock } from "@/src/features/products/hooks";
import { formatAgo, formatCurrency, orderCode } from "@/src/shared/lib/format";

const isOpen = (status: string) => status === "PENDING" || status === "RESERVED";
const TABS = [
  { value: "all", label: "Todas", test: () => true },
  { value: "pending", label: "Pendientes", test: (status: string) => status === "PENDING" },
  { value: "reserved", label: "Reservadas", test: (status: string) => status === "RESERVED" },
  { value: "closed", label: "Cerradas", test: (status: string) => !isOpen(status) },
];

export function OrdersScreen() {
  const now = useNow();
  const [tab, setTab] = useState(TABS[0]);
  const query = useOrders();
  const products = useStock().data ?? [];
  const action = useOrderAction();
  const orders = query.data ?? [];
  const visible = orders.filter(({ status }) => tab.test(status));

  return (
    <>
      <header className="page-head"><h1>Órdenes</h1></header>

      <div className="toolbar">
        <div className="segments" role="group" aria-label="Filtrar órdenes">
          {TABS.map((item) => (
            <button key={item.value} type="button" aria-pressed={tab.value === item.value} onClick={() => setTab(item)}>
              {item.label} <span>{orders.filter(({ status }) => item.test(status)).length}</span>
            </button>
          ))}
        </div>
      </div>

      {query.isSuccess && visible.length === 0 ? <p className="card empty">No hay órdenes en esta vista.</p> : null}
      <ul className="order-list">
        {visible.map((order) => {
          const overdue = order.status === "RESERVED" && isOverdue(order.reservedUntil, now);
          const run = (type: "reserve" | "cancel" | "expire") => action.mutate({ type, orderId: order.id });
          return (
            <li key={order.id}>
              <div className="order-id">
                <b>{orderCode(order.id)}</b>
                <small>{formatAgo(order.createdAt, now)}</small>
              </div>
              <OrderItems order={order} products={products} />
              <b className="order-total">{formatCurrency(order.totalAmount)}</b>
              <div className="order-status">
                <span className={`badge status-${order.status.toLowerCase()}`}>{getOrderStatusLabel(order.status)}</span>
                {order.status === "RESERVED" ? <ReservationClock until={order.reservedUntil} now={now} /> : null}
              </div>
              <div className="order-actions">
                {order.status === "PENDING" ? (
                  <button type="button" className="btn small" disabled={action.isPending} onClick={() => run("reserve")}>Reservar stock</button>
                ) : null}
                {overdue ? (
                  <button type="button" className="btn small" disabled={action.isPending} onClick={() => run("expire")}>Liberar stock</button>
                ) : isOpen(order.status) ? (
                  <button type="button" className="btn quiet small" disabled={action.isPending} onClick={() => run("cancel")}>Cancelar</button>
                ) : null}
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
