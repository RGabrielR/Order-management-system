"use client";

import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Minus, Plus, Search } from "lucide-react";
import { toast } from "sonner";
import { createOrder } from "@/src/features/orders/service/orders-service";
import { ProductImage } from "@/src/features/products/components/product-image";
import { StockBadge } from "@/src/features/products/components/stock-level";
import { useStock } from "@/src/features/products/hooks";
import { formatCurrency, orderCode } from "@/src/shared/lib/format";

export function CreateOrderScreen() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [confirmOpen, setConfirmOpen] = useState(false);

  // The full list keeps the cart intact while the search narrows what is shown.
  const products = useStock().data ?? [];
  const term = search.trim().toLowerCase();
  const visible = products.filter(({ name, sku }) => `${name} ${sku}`.toLowerCase().includes(term));
  const lines = products.filter(({ id }) => quantities[id] > 0).map((product) => ({ product, quantity: quantities[product.id] }));
  const total = lines.reduce((sum, { product, quantity }) => sum + (product.price ?? 0) * quantity, 0);

  const setQuantity = (id: string, quantity: number, max: number) =>
    setQuantities((previous) => ({ ...previous, [id]: Math.min(max, Math.max(0, Math.trunc(quantity) || 0)) }));

  const mutation = useMutation({
    mutationFn: () => createOrder({ items: lines.map(({ product, quantity }) => ({ productId: product.id, quantity })) }),
    onSuccess: (order) => {
      toast.success(`Orden ${orderCode(order.id)} creada. Falta reservar el stock.`);
      setQuantities({});
      setConfirmOpen(false);
      return queryClient.invalidateQueries();
    },
  });

  const summary = (
    <>
      <ul className="cart">
        {lines.map(({ product, quantity }) => (
          <li key={product.id}>
            <ProductImage sku={product.sku} className="mini" />
            <span className="grow">{quantity} × {product.name}</span>
            <b>{formatCurrency((product.price ?? 0) * quantity)}</b>
          </li>
        ))}
      </ul>
      <p className="cart-total"><span>Total</span><b>{formatCurrency(total)}</b></p>
    </>
  );

  return (
    <>
      <header className="page-head"><h1>Nueva orden</h1></header>

      <div className="order-builder">
        <div>
          <label className="search">
            <Search aria-hidden="true" />
            <input type="search" aria-label="Buscar producto" placeholder="Buscar producto" value={search} onChange={(event) => setSearch(event.target.value)} />
          </label>
          <ul className="catalog">
            {visible.map((product) => {
              const quantity = quantities[product.id] ?? 0;
              return (
                <li key={product.id} className={product.level === "out" ? "sold-out" : ""}>
                  <ProductImage sku={product.sku} />
                  <h2>{product.name}</h2>
                  <p><b>{formatCurrency(product.price)}</b></p>
                  {product.level === "ok" ? <small>{product.available} disponibles</small> : product.level === "low" ? <small className="low-text">Quedan {product.available}</small> : <StockBadge level="out" />}
                  {product.level === "out" ? null : (
                    <div className="stepper">
                      <button type="button" aria-label={`Quitar ${product.name}`} disabled={!quantity} onClick={() => setQuantity(product.id, quantity - 1, product.available)}><Minus aria-hidden="true" /></button>
                      <input type="number" min="0" max={product.available} aria-label={`Cantidad de ${product.name}`} value={quantity} onChange={(event) => setQuantity(product.id, Number(event.target.value), product.available)} />
                      <button type="button" aria-label={`Sumar ${product.name}`} disabled={quantity >= product.available} onClick={() => setQuantity(product.id, quantity + 1, product.available)}><Plus aria-hidden="true" /></button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>

        <aside className={`card cart-card ${lines.length ? "" : "is-empty"}`}>
          <h2>Tu orden</h2>
          {lines.length ? summary : <p className="empty">Elegí productos para armar la orden.</p>}
          <Dialog.Root open={confirmOpen} onOpenChange={setConfirmOpen}>
            <Dialog.Trigger asChild>
              <button type="button" className="btn" disabled={!lines.length}>Confirmar orden</button>
            </Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Overlay className="overlay" />
              <Dialog.Content className="dialog">
                <Dialog.Title>Confirmar la orden</Dialog.Title>
                <Dialog.Description>El stock se aparta recién cuando la reservás desde Órdenes.</Dialog.Description>
                {summary}
                <div className="dialog-actions">
                  <Dialog.Close asChild><button type="button" className="btn quiet">Volver</button></Dialog.Close>
                  <button type="button" className="btn" onClick={() => mutation.mutate()} disabled={mutation.isPending}>
                    {mutation.isPending ? "Enviando…" : "Enviar orden"}
                  </button>
                </div>
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
        </aside>
      </div>
    </>
  );
}
