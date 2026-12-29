"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { cancelOrder, createOrder, idempotencyKey, reserveOrder } from "@/src/features/orders/service/orders-service";
import {
  createProduct,
  deleteProduct,
  getInventory,
  upsertInventory,
} from "@/src/features/products/service/products-service";
import { ApiError } from "@/src/shared/lib/api/api-error";

const RETRIES = 3;
const RACE_ORDERS = 8;
const RACE_STOCK = 5;

type Attempt = { label: string; ok: boolean; detail: string };

async function createTestProduct(stock: number) {
  const product = await createProduct({
    sku: `TEST-${crypto.randomUUID().slice(0, 8)}`,
    name: "Producto de prueba",
    price: 1000,
  });
  await upsertInventory(product.id, stock);
  return product;
}

/** Leaves the warehouse as it was: cancels what the test created and removes its product. */
async function cleanUp(productId: string, orderIds: Iterable<string>) {
  await Promise.all(Array.from(orderIds, (id) => cancelOrder(id)));
  await deleteProduct(productId);
}

async function runRetries() {
  const product = await createTestProduct(1);
  const key = idempotencyKey();
  const attempts: Attempt[] = [];
  const ids = new Set<string>();
  for (let index = 1; index <= RETRIES; index += 1) {
    const order = await createOrder({ items: [{ productId: product.id, quantity: 1 }] }, key);
    attempts.push({
      label: `Envío ${index}`,
      ok: true,
      detail: `${ids.has(order.id) ? "misma orden" : "orden nueva"} ${order.id.slice(0, 8)}`,
    });
    ids.add(order.id);
  }
  await cleanUp(product.id, ids);
  return { attempts, summary: `${RETRIES} envíos, ${ids.size} orden creada` };
}

async function runRace() {
  const product = await createTestProduct(RACE_STOCK);
  const orders = await Promise.all(
    Array.from({ length: RACE_ORDERS }, () => createOrder({ items: [{ productId: product.id, quantity: 1 }] })),
  );
  const results = await Promise.allSettled(orders.map((order) => reserveOrder(order.id)));
  const attempts = results.map<Attempt>((result, index) => ({
    label: `Orden ${index + 1}`,
    ok: result.status === "fulfilled",
    detail:
      result.status === "fulfilled"
        ? "reservada"
        : result.reason instanceof ApiError
          ? `${result.reason.status}: ${result.reason.message}`
          : "error",
  }));
  const inventory = await getInventory(product.id);
  await cleanUp(product.id, orders.map(({ id }) => id));
  return {
    attempts,
    summary: `${inventory.stockReserved ?? 0} unidades reservadas, ${inventory.stockAvailable} disponibles`,
  };
}

type ExperimentProps = {
  title: string;
  description: string;
  action: string;
  run: () => Promise<{ attempts: Attempt[]; summary: string }>;
};

function Experiment({ title, description, action, run }: ExperimentProps) {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: run,
    onSettled: () => queryClient.invalidateQueries(),
  });

  return (
    <article className="card lab-card">
      <h2>{title}</h2>
      <p>{description}</p>
      <button type="button" className="btn" disabled={mutation.isPending} onClick={() => mutation.mutate()}>
        {mutation.isPending ? "Ejecutando…" : action}
      </button>
      <div aria-live="polite">
        {mutation.data ? (
          <>
            <ol className="lab-results">
              {mutation.data.attempts.map((attempt) => (
                <li key={attempt.label}>
                  <span>{attempt.label}</span>
                  <span className={attempt.ok ? "badge ok" : "badge out"}>{attempt.detail}</span>
                </li>
              ))}
            </ol>
            <strong>{mutation.data.summary}</strong>
          </>
        ) : null}
      </div>
    </article>
  );
}

export function LabScreen() {
  return (
    <>
      <header className="page-head"><h1>Pruebas</h1></header>
      <p className="lead">Dos fallas típicas de un sistema de órdenes. Provocalas y mirá cómo responde este.</p>
      <div className="lab-grid">
        <Experiment
          title="Reintentos"
          description={`Se corta la red y el cliente manda la misma compra ${RETRIES} veces, con el mismo Idempotency-Key.`}
          action="Repetir la compra"
          run={runRetries}
        />
        <Experiment
          title="Sobreventa"
          description={`${RACE_ORDERS} órdenes piden a la vez un producto con ${RACE_STOCK} unidades.`}
          action="Lanzar las órdenes"
          run={runRace}
        />
      </div>
    </>
  );
}
