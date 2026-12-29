import { beforeEach, describe, expect, it } from "vitest";
import { DemoBackend } from "@/src/shared/lib/api/demo/demo-backend";
import type { Order } from "@/src/features/orders/types/order.types";
import type { Inventory, Product } from "@/src/features/products/types/product.types";

describe("DemoBackend", () => {
  let clock: number;
  let backend: DemoBackend;
  let productId: string;

  function send<T>(method: string, path: string, body?: Record<string, unknown>, idempotencyKey?: string) {
    const response = backend.handle({ method, path, body, idempotencyKey });
    return { status: response.status, data: (response.body as { data: T }).data };
  }
  const order = (quantity: number, key?: string) =>
    send<Order>("post", "/orders", { items: [{ productId, quantity }] }, key);
  const stock = () => send<Inventory>("get", `/products/${productId}/inventory`).data;

  beforeEach(() => {
    clock = Date.parse("2026-01-01T00:00:00Z");
    backend = new DemoBackend(null, () => clock);
    productId = send<Product[]>("get", "/products").data[0].id;
    send("put", `/products/${productId}/inventory`, { stockAvailable: 5 });
  });

  it("replays the original response when an Idempotency-Key is retried", () => {
    const first = order(1, "key-1");
    send("post", `/orders/${first.data.id}/reserve`);
    const retry = order(1, "key-1");

    expect(retry).toEqual(first);
    expect(send<Order[]>("get", "/orders").data).toHaveLength(1);
  });

  it("rejects an Idempotency-Key reused with a different payload", () => {
    order(1, "key-1");
    expect(order(2, "key-1").status).toBe(409);
  });

  it("never reserves more than the available stock", () => {
    const orders = Array.from({ length: 8 }, () => order(1).data);
    const statuses = orders.map(({ id }) => send("post", `/orders/${id}/reserve`).status);

    expect(statuses.filter((status) => status === 200)).toHaveLength(5);
    expect(statuses.filter((status) => status === 409)).toHaveLength(3);
    expect(stock()).toMatchObject({ stockAvailable: 0, stockReserved: 5 });
  });

  it("releases already reserved items when one product of the order lacks stock", () => {
    const other = send<Product[]>("get", "/products").data[1].id;
    send("put", `/products/${other}/inventory`, { stockAvailable: 0 });
    const created = send<Order>("post", "/orders", {
      items: [{ productId, quantity: 2 }, { productId: other, quantity: 1 }],
    });

    expect(send("post", `/orders/${created.data.id}/reserve`).status).toBe(409);
    expect(stock()).toMatchObject({ stockAvailable: 5, stockReserved: 0 });
  });

  it("returns stock on cancel and only expires a reservation after its TTL", () => {
    const cancelled = order(2).data;
    send("post", `/orders/${cancelled.id}/reserve`);
    expect(send<Order>("post", `/orders/${cancelled.id}/cancel`).data.status).toBe("CANCELLED");
    expect(stock().stockAvailable).toBe(5);

    const expiring = order(2).data;
    send("post", `/orders/${expiring.id}/reserve`);
    expect(send("post", `/orders/${expiring.id}/expire`).status).toBe(409);
    clock += 15 * 60 * 1000 + 1;
    expect(send<Order>("post", `/orders/${expiring.id}/expire`).data.status).toBe("EXPIRED");
    expect(stock()).toMatchObject({ stockAvailable: 5, stockReserved: 0 });
  });

  it("rejects duplicate SKUs and negative stock", () => {
    expect(send("post", "/products", { sku: "AUD-001", name: "Repetido" }).status).toBe(409);
    expect(send("post", `/products/${productId}/inventory/adjust`, { delta: -6 }).status).toBe(400);
  });
});
