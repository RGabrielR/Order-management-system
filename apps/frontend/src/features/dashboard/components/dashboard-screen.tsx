"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { OrderItems } from "@/src/features/orders/components/order-items";
import { isOverdue, ReservationClock } from "@/src/features/orders/components/reservation-clock";
import { useNow, useOrderAction, useOrders } from "@/src/features/orders/hooks";
import { ProductImage } from "@/src/features/products/components/product-image";
import { StockBadge, StockBar } from "@/src/features/products/components/stock-level";
import { useStock } from "@/src/features/products/hooks";
import { formatCurrency, orderCode } from "@/src/shared/lib/format";

export function DashboardScreen() {
  const now = useNow();
  const products = useStock().data ?? [];
  const orders = useOrders().data ?? [];
  const action = useOrderAction();

  const available = products.reduce((sum, item) => sum + item.available, 0);
  const reserved = products.reduce((sum, item) => sum + item.reserved, 0);
  const value = products.reduce((sum, item) => sum + (item.available + item.reserved) * (item.price ?? 0), 0);
  const restock = products.filter(({ level }) => level !== "ok").sort((a, b) => a.available - b.available);
  const held = orders
    .filter(({ status }) => status === "RESERVED")
    .sort((a, b) => Date.parse(a.reservedUntil ?? "") - Date.parse(b.reservedUntil ?? ""));
  const pending = orders.filter(({ status }) => status === "PENDING").length;

  return (
    <>
      <header className="page-head">
        <h1>Resumen</h1>
      </header>

      <section className="summary" aria-label="Estado del stock">
        <div className="summary-main">
          <p>Unidades en depósito</p>
          <strong>{(available + reserved).toLocaleString("es-AR")}</strong>
          <StockBar available={available} reserved={reserved} />
          <ul className="legend">
            <li><i className="free" /> {available} disponibles</li>
            <li><i className="held" /> {reserved} reservadas por órdenes</li>
          </ul>
        </div>
        <dl>
          <div><dt>Valor del stock</dt><dd>{formatCurrency(value)}</dd></div>
          <div><dt>Órdenes sin reservar</dt><dd>{pending}</dd></div>
          <div><dt>Productos para reponer</dt><dd>{restock.length}</dd></div>
        </dl>
      </section>

      <div className="columns">
        <section className="card">
          <div className="card-head">
            <h2>Reservas activas</h2>
            <Link href="/orders">Ver órdenes <ArrowRight aria-hidden="true" /></Link>
          </div>
          {held.length === 0 ? <p className="empty">Ninguna orden tiene stock reservado.</p> : null}
          <ul className="rows">
            {held.slice(0, 5).map((order) => (
              <li key={order.id}>
                <div className="grow">
                  <small>{orderCode(order.id)}</small>
                  <OrderItems order={order} products={products} />
                </div>
                {isOverdue(order.reservedUntil, now) ? (
                  <button type="button" className="btn quiet small" disabled={action.isPending} onClick={() => action.mutate({ type: "expire", orderId: order.id })}>
                    Liberar stock
                  </button>
                ) : (
                  <ReservationClock until={order.reservedUntil} now={now} />
                )}
              </li>
            ))}
          </ul>
        </section>

        <section className="card">
          <div className="card-head">
            <h2>Para reponer</h2>
            <Link href="/products">Ver stock <ArrowRight aria-hidden="true" /></Link>
          </div>
          {restock.length === 0 ? <p className="empty">Todos los productos tienen stock suficiente.</p> : null}
          <ul className="rows">
            {restock.slice(0, 5).map((product) => (
              <li key={product.id}>
                <ProductImage sku={product.sku} className="mini" />
                <div className="grow">
                  <b>{product.name}</b>
                  <small>{product.available === 0 ? "No quedan" : product.available === 1 ? "Queda 1" : `Quedan ${product.available}`}{product.reserved ? `, ${product.reserved} en reservas` : ""}</small>
                </div>
                <StockBadge level={product.level} />
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
