"use client";

import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { createOrder } from "@/src/features/orders/service/orders-service";
import type { Order } from "@/src/features/orders/types/order.types";
import { getOrderStatusLabel } from "@/src/features/orders/constants/order-status-labels";
import { fetchProducts, getInventory } from "@/src/features/products/service/products-service";
import { formatCurrency } from "@/src/shared/lib/format";
import * as Dialog from "@radix-ui/react-dialog";

export function CreateOrderScreen() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [confirmOpen, setConfirmOpen] = useState(false);

  const productsQuery = useQuery({
    queryKey: ["products", "order-form", search],
    queryFn: async () => {
      const response = await fetchProducts(1, 100, search);
      const enriched = await Promise.all(
        response.data.map(async (product) => {
          try {
            const inventory = await getInventory(product.id);
            return { ...product, stockAvailable: inventory.stockAvailable };
          } catch {
            return { ...product, stockAvailable: 0 };
          }
        }),
      );
      return enriched;
    },
  });

  const selectedItems = useMemo(
    () =>
      Object.entries(quantities)
        .filter(([, quantity]) => quantity > 0)
        .map(([productId, quantity]) => ({ productId, quantity })),
    [quantities],
  );

  const selectedDetails = useMemo(() => {
    const products = productsQuery.data ?? [];
    return selectedItems
      .map((item) => {
        const product = products.find((candidate) => candidate.id === item.productId);
        if (!product) {
          return null;
        }

        const unitPrice = product.price ?? 0;
        const subtotal = unitPrice * item.quantity;

        return {
          productId: item.productId,
          name: product.name,
          description: product.description || "Sin descripcion",
          unitPrice,
          quantity: item.quantity,
          subtotal,
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);
  }, [productsQuery.data, selectedItems]);

  const total = useMemo(() => {
    const map = new Map((productsQuery.data ?? []).map((product) => [product.id, product.price ?? 0]));
    return selectedItems.reduce((sum, item) => sum + (map.get(item.productId) ?? 0) * item.quantity, 0);
  }, [productsQuery.data, selectedItems]);

  const createMutation = useMutation({
    mutationFn: async () => {
      if (!selectedItems.length) {
        throw new Error("Selecciona al menos un producto");
      }
      return createOrder({ items: selectedItems });
    },
    onSuccess: (order: Order) => {
      toast.success(`Orden creada con estado ${getOrderStatusLabel(order.status)}`);
      setQuantities({});
      setConfirmOpen(false);
      queryClient.invalidateQueries({ queryKey: ["orders"] });
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "No se pudo crear la orden");
    },
  });

  return (
    <section>
      <h2>Crear orden</h2>
      <p className="subtitle">Selecciona productos y confirma en modal antes de enviar.</p>

      <div className="filter-row">
        <input placeholder="Buscar producto" value={search} onChange={(event) => setSearch(event.target.value)} />
      </div>

      <div className="product-grid">
        {(productsQuery.data ?? []).map((product) => (
          <article key={product.id} className="product-card">
            <small>{product.sku}</small>
            <h3>{product.name}</h3>
            <p>{formatCurrency(product.price)}</p>
            <p>Disponible: {product.stockAvailable}</p>
            <input
              type="number"
              min="0"
              max={product.stockAvailable}
              value={quantities[product.id] ?? 0}
              onChange={(event) =>
                setQuantities((prev) => ({
                  ...prev,
                  [product.id]: Number(event.target.value),
                }))
              }
            />
          </article>
        ))}
      </div>

      <div className="checkout-row">
        <p>
          Items seleccionados: {selectedItems.length} | Total estimado: <strong>{formatCurrency(total)}</strong>
        </p>

        <Dialog.Root open={confirmOpen} onOpenChange={setConfirmOpen}>
          <Dialog.Trigger asChild>
            <button type="button" disabled={!selectedItems.length}>
              Confirmar orden
            </button>
          </Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Overlay className="dialog-overlay" />
            <Dialog.Content className="dialog-content">
              <Dialog.Title>Confirmar creacion de orden</Dialog.Title>
              <Dialog.Description>Se enviara la orden con {selectedItems.length} item(s).</Dialog.Description>
              <ul className="simple-list">
                {selectedDetails.map((item) => (
                  <li key={item.productId}>
                    <div>
                      <p>
                        <strong>{item.name}</strong>
                      </p>
                      <p>{item.description}</p>
                      <p>
                        {formatCurrency(item.unitPrice)} x {item.quantity} ={" "}
                        <strong>{formatCurrency(item.subtotal)}</strong>
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
              <p>
                Total final: <strong>{formatCurrency(total)}</strong>
              </p>
              <button type="button" onClick={() => createMutation.mutate()} disabled={createMutation.isPending}>
                {createMutation.isPending ? "Enviando..." : "Enviar orden"}
              </button>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </div>
    </section>
  );
}

