import type { Order, OrderStatus } from "@/src/features/orders/types/order.types";
import type { Inventory, Product } from "@/src/features/products/types/product.types";
import { NotificationType, type Notification } from "@/src/features/notifications/types/notification.types";
import type { ApiErrorDetail, ApiPagination } from "@/src/shared/types/api.types";

/**
 * In-browser port of the business rules in apps/backend. It keeps the same routes, envelopes
 * and status codes, so the UI cannot tell the two apart. State is per visitor.
 */

const STORAGE_KEY = "oms_demo_state_v2";
const USER = { id: "demo-user", username: "invitado" };
const RESERVATION_TTL_MS = 15 * 60 * 1000;
/** Keeps the visitor's sessionStorage bounded. */
const MAX_RECORDS = 200;

type IdempotencyRecord = { key: string; route: string; payload: string; result: DemoResponse };
type DemoState = {
  products: Product[];
  inventory: Record<string, Inventory>;
  orders: Order[];
  notifications: Notification[];
  idempotency: IdempotencyRecord[];
};

export type DemoRequest = {
  method: string;
  path: string;
  params?: Record<string, unknown>;
  body?: Record<string, unknown>;
  idempotencyKey?: string;
};
export type DemoResponse = { status: number; body: unknown };
type StateStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;

class DemoHttpError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    readonly es: string,
    readonly en: string,
  ) {
    super(en);
  }
}

const notFound = () => new DemoHttpError(404, "NOT_FOUND", "No encontrado", "Not Found");
const conflict = (es = "Conflicto", en = "Conflict") => new DemoHttpError(409, "CONFLICT", es, en);
const badRequest = (es: string, en: string) => new DemoHttpError(400, "BAD_REQUEST", es, en);

const SEED: [sku: string, name: string, description: string, price: number, stock: number][] = [
  ["AUD-001", "Auriculares inalámbricos", "Cancelación de ruido y 30 h de batería.", 189999, 24],
  ["NBK-014", "Notebook 14\"", "16 GB de RAM y 512 GB de almacenamiento.", 1499999, 8],
  ["TEC-087", "Teclado inalámbrico", "Bajo perfil, recargable por USB-C.", 94999, 31],
  ["REL-040", "Reloj inteligente", "Ritmo cardíaco y 7 días de batería.", 219999, 12],
  ["MOC-018", "Mochila urbana", "20 litros, con bolsillo para notebook.", 89999, 46],
  ["ZAP-042", "Zapatillas urbanas", "Suela de goma y capellada de cuero.", 134999, 5],
  ["BIC-028", "Bicicleta de ruta", "Cuadro de acero, rodado 28.", 629999, 3],
  ["LAM-011", "Lámpara de pie", "Metal gris, cabezal orientable.", 78999, 17],
  ["SIL-203", "Silla giratoria", "Tapizada, con base de madera.", 249999, 9],
  ["BAN-065", "Banqueta de madera", "65 cm de alto, apilable.", 57999, 0],
  ["TAZ-330", "Taza de cerámica", "330 ml, apta para microondas.", 12999, 88],
  ["PLA-009", "Suculenta en maceta", "Maceta de cerámica de 9 cm.", 15999, 4],
];

type SeedOrder = { minutesAgo: number; items: [sku: string, quantity: number][]; end?: "reserve" | "cancel" };

/** Recent activity, so the demo opens on a warehouse that is already working. */
const SEED_ORDERS: SeedOrder[] = [
  { minutesAgo: 190, items: [["TAZ-330", 12]], end: "cancel" },
  { minutesAgo: 95, items: [["SIL-203", 2], ["LAM-011", 1]], end: "cancel" },
  { minutesAgo: 21, items: [["ZAP-042", 2]], end: "reserve" },
  { minutesAgo: 11, items: [["NBK-014", 3], ["MOC-018", 3]], end: "reserve" },
  { minutesAgo: 6, items: [["AUD-001", 6]], end: "reserve" },
  { minutesAgo: 3, items: [["BIC-028", 1]], end: "reserve" },
  { minutesAgo: 1, items: [["TEC-087", 4], ["REL-040", 1]] },
];

function envelope(status: number, message: string, data: unknown, pagination?: ApiPagination): DemoResponse {
  return { status, body: { status, message, data, ...(pagination ? { pagination } : {}) } };
}

export class DemoBackend {
  private state: DemoState;
  /** Set only while seeding, to date the sample orders in the past. */
  private backdate = 0;

  constructor(
    private readonly storage: StateStorage | null = null,
    private readonly clock: () => number = Date.now,
    private readonly withActivity = false,
  ) {
    const saved = this.load();
    this.state = saved ?? this.seed();
    if (!saved) this.seedActivity();
  }

  private now() {
    return this.clock() - this.backdate;
  }

  reset() {
    this.storage?.removeItem(STORAGE_KEY);
    this.state = this.seed();
    this.seedActivity();
  }

  handle(request: DemoRequest): DemoResponse {
    try {
      const result = this.withIdempotency(request, () => this.route(request));
      this.save();
      // Same isolation as JSON over the wire: callers never hold references to our state.
      return structuredClone(result);
    } catch (error) {
      if (!(error instanceof DemoHttpError)) throw error;
      const detail: ApiErrorDetail = {
        name: error.name,
        code: error.code,
        message: { es: error.es, en: error.en },
        status: error.status,
      };
      return { status: error.status, body: { status: error.status, message: null, data: null, error: detail } };
    }
  }

  private route({ method, path, params = {}, body = {} }: DemoRequest): DemoResponse {
    const [resource, id, action, subAction] = path.split("/").filter(Boolean);
    const operation = [method.toUpperCase(), resource, id && ":id", action, subAction].filter(Boolean).join(" ");

    switch (operation) {
      case "POST auth :id":
        return envelope(200, "Login", { accessToken: "demo-session", tokenType: "Bearer", expiresIn: "1h" });
      case "GET auth :id":
        return envelope(200, "User", USER);
      case "GET products":
        return this.listProducts(params);
      case "POST products":
        return envelope(201, "Product created", this.createProduct(body));
      case "GET products :id":
        return envelope(200, "Product", this.product(id));
      case "PATCH products :id":
        return envelope(200, "Product updated", this.updateProduct(id, body));
      case "DELETE products :id":
        this.product(id).isActive = false;
        return envelope(200, "Product deleted", null);
      case "GET products :id inventory":
        return envelope(200, "Inventory", this.stock(id));
      case "PUT products :id inventory":
        return envelope(200, "Inventory updated", this.upsertInventory(id, body));
      case "POST products :id inventory adjust":
        return envelope(200, "Inventory adjusted", this.adjustInventory(id, Number(body.delta)));
      case "GET orders":
        return this.listOrders(params);
      case "POST orders":
        return envelope(201, "Order created", this.createOrder(body));
      case "POST orders :id reserve":
        return envelope(200, "Order reserved", this.reserve(id));
      case "POST orders :id cancel":
        return envelope(200, "Order cancelled", this.close(id, "CANCELLED"));
      case "POST orders :id expire":
        return envelope(200, "Order expired", this.close(id, "EXPIRED"));
      case "GET notifications":
        return envelope(200, "Notifications", this.state.notifications.slice(0, Number(params.limit ?? 20)));
      case "PATCH notifications :id":
        return envelope(200, "Notifications updated", this.markAllRead());
      case "PATCH notifications :id read":
        return envelope(200, "Notification updated", this.markRead(id));
      default:
        throw notFound();
    }
  }

  private withIdempotency(request: DemoRequest, handler: () => DemoResponse): DemoResponse {
    if (!request.idempotencyKey) return handler();
    const route = `${request.method.toUpperCase()} ${request.path}`;
    const payload = JSON.stringify(request.body ?? {});
    const previous = this.state.idempotency.find(
      (record) => record.key === request.idempotencyKey && record.route === route,
    );
    if (previous) {
      if (previous.payload !== payload) {
        throw conflict(
          "Idempotency key ya fue usado con un payload diferente",
          "Idempotency key already used with different payload",
        );
      }
      return previous.result;
    }
    // Cloned because the order keeps changing, but a replay must return the original response.
    const result = structuredClone(handler());
    this.state.idempotency = [
      { key: request.idempotencyKey, route, payload, result },
      ...this.state.idempotency,
    ].slice(0, MAX_RECORDS);
    return result;
  }

  // --- Products and inventory

  private product(id: string): Product {
    const product = this.state.products.find((item) => item.id === id && item.isActive);
    if (!product) throw notFound();
    return product;
  }

  private stock(productId: string): Inventory {
    this.product(productId);
    const inventory = this.state.inventory[productId];
    if (!inventory) throw notFound();
    return inventory;
  }

  private listProducts(params: Record<string, unknown>) {
    const query = String(params.q ?? "").trim().toLowerCase();
    const matches = this.state.products.filter(
      (item) => item.isActive && (!query || `${item.sku} ${item.name}`.toLowerCase().includes(query)),
    );
    return this.paginate("Products list", matches, Number(params.page ?? 1), Number(params.limit ?? 20));
  }

  private assertSkuIsFree(sku: unknown, exceptId?: string) {
    if (this.state.products.some((item) => item.sku === sku && item.id !== exceptId)) {
      throw conflict("El SKU ya existe", "SKU already exists");
    }
  }

  private createProduct(body: Record<string, unknown>): Product {
    this.assertSkuIsFree(body.sku);
    const product = {
      ...(body as Pick<Product, "sku" | "name" | "description" | "price">),
      id: crypto.randomUUID(),
      isActive: true,
      ...this.timestamps(),
    };
    this.state.products = [product, ...this.state.products].slice(0, MAX_RECORDS);
    return product;
  }

  private updateProduct(id: string, body: Record<string, unknown>): Product {
    const product = this.product(id);
    if (body.sku !== undefined) this.assertSkuIsFree(body.sku, id);
    const changes = Object.fromEntries(Object.entries(body).filter(([, value]) => value !== undefined));
    return Object.assign(product, changes, { updatedAt: this.timestamps().updatedAt });
  }

  private upsertInventory(productId: string, body: Record<string, unknown>): Inventory {
    this.product(productId);
    const inventory: Inventory = {
      id: crypto.randomUUID(),
      productId,
      ...this.timestamps(),
      ...this.state.inventory[productId],
      stockAvailable: Number(body.stockAvailable),
      stockReserved: Number(body.stockReserved ?? 0),
    };
    this.state.inventory[productId] = inventory;
    return inventory;
  }

  private adjustInventory(productId: string, delta: number): Inventory {
    const inventory = this.stock(productId);
    if (inventory.stockAvailable + delta < 0) {
      throw badRequest(
        "El ajuste dejaría el stock en negativo",
        "Inventory adjustment would result in negative stock",
      );
    }
    inventory.stockAvailable += delta;
    return inventory;
  }

  /** Mirrors the conditional UPDATE ... WHERE "stockAvailable" >= quantity. */
  private reserveStock(productId: string, quantity: number): boolean {
    const inventory = this.state.inventory[productId];
    if (!inventory || quantity <= 0 || inventory.stockAvailable < quantity) return false;
    inventory.stockAvailable -= quantity;
    inventory.stockReserved = (inventory.stockReserved ?? 0) + quantity;
    return true;
  }

  private releaseStock(productId: string, quantity: number) {
    const inventory = this.state.inventory[productId];
    if (!inventory || (inventory.stockReserved ?? 0) < quantity) return;
    inventory.stockAvailable += quantity;
    inventory.stockReserved = (inventory.stockReserved ?? 0) - quantity;
  }

  // --- Orders

  private order(id: string): Order {
    const order = this.state.orders.find((item) => item.id === id);
    if (!order) throw notFound();
    return order;
  }

  private listOrders(params: Record<string, unknown>) {
    return this.paginate("Orders list", this.state.orders, Number(params.page ?? 1), Number(params.size ?? 20));
  }

  private createOrder(body: Record<string, unknown>): Order {
    const requested = (body.items ?? []) as { productId: string; quantity: number }[];
    if (requested.length === 0 || requested.some((item) => !(item.quantity >= 1))) {
      throw badRequest("Solicitud incorrecta", "Bad Request");
    }
    const quantities = new Map<string, number>();
    for (const { productId, quantity } of requested) {
      quantities.set(productId, (quantities.get(productId) ?? 0) + quantity);
    }
    const items = [...quantities].map(([productId, quantity]) => {
      const unitPrice = this.product(productId).price;
      return { productId, quantity, unitPrice, subtotal: unitPrice === undefined ? undefined : unitPrice * quantity };
    });
    const order: Order = {
      id: crypto.randomUUID(),
      userId: USER.id,
      status: "PENDING",
      items,
      totalAmount: items.every((item) => item.subtotal !== undefined)
        ? items.reduce((sum, item) => sum + (item.subtotal ?? 0), 0)
        : undefined,
      ...this.timestamps(),
    };
    this.state.orders = [order, ...this.state.orders].slice(0, MAX_RECORDS);
    this.notify(NotificationType.ORDER_CREATED, order);
    return order;
  }

  private reserve(id: string): Order {
    const order = this.order(id);
    if (order.status !== "PENDING") throw conflict();
    const reserved: Order["items"] = [];
    for (const item of order.items) {
      if (!this.reserveStock(item.productId, item.quantity)) {
        reserved.forEach((done) => this.releaseStock(done.productId, done.quantity));
        throw conflict("Stock insuficiente para reservar la orden", "Insufficient stock to reserve order");
      }
      reserved.push(item);
    }
    order.reservedUntil = new Date(this.now() + RESERVATION_TTL_MS).toISOString();
    return this.transition(order, "RESERVED");
  }

  private close(id: string, status: "CANCELLED" | "EXPIRED"): Order {
    const order = this.order(id);
    if (order.status !== "PENDING" && order.status !== "RESERVED") throw conflict();
    if (order.status === "RESERVED") {
      const isStillHeld = Date.parse(order.reservedUntil ?? "") > this.now();
      if (status === "EXPIRED" && isStillHeld) {
        throw conflict("La reserva todavía está vigente", "Reservation is still active");
      }
      order.items.forEach((item) => this.releaseStock(item.productId, item.quantity));
    }
    order.reservedUntil = undefined;
    return this.transition(order, status);
  }

  private transition(order: Order, status: OrderStatus): Order {
    const previousStatus = order.status;
    order.status = status;
    order.updatedAt = this.timestamps().updatedAt;
    this.notify(NotificationType.ORDER_STATUS_CHANGED, order, previousStatus);
    return order;
  }

  // --- Notifications

  private notify(type: NotificationType, order: Order, previousStatus?: OrderStatus) {
    const notification: Notification = {
      id: crypto.randomUUID(),
      userId: USER.id,
      type,
      payload: { orderId: order.id, status: order.status, ...(previousStatus ? { previousStatus } : {}) },
      isRead: false,
      ...this.timestamps(),
    };
    this.state.notifications = [notification, ...this.state.notifications].slice(0, MAX_RECORDS);
  }

  private markRead(id: string): Notification {
    const notification = this.state.notifications.find((item) => item.id === id);
    if (!notification) throw notFound();
    notification.isRead = true;
    return notification;
  }

  private markAllRead() {
    const unread = this.state.notifications.filter((item) => !item.isRead);
    unread.forEach((item) => (item.isRead = true));
    return { updatedCount: unread.length };
  }

  // --- Helpers

  private paginate(message: string, rows: unknown[], page: number, requestedSize: number) {
    const size = Math.min(requestedSize, 100);
    return envelope(200, message, rows.slice((page - 1) * size, page * size), { count: rows.length, page, size });
  }

  private timestamps() {
    const iso = new Date(this.now()).toISOString();
    return { createdAt: iso, updatedAt: iso };
  }

  private seed(): DemoState {
    const state: DemoState = { products: [], inventory: {}, orders: [], notifications: [], idempotency: [] };
    for (const [sku, name, description, price, stockAvailable] of SEED) {
      const id = crypto.randomUUID();
      state.products.push({ id, sku, name, description, price, isActive: true, ...this.timestamps() });
      state.inventory[id] = {
        id: crypto.randomUUID(),
        productId: id,
        stockAvailable,
        stockReserved: 0,
        ...this.timestamps(),
      };
    }
    return state;
  }

  private seedActivity() {
    if (!this.withActivity) return;
    const idBySku = new Map(this.state.products.map((product) => [product.sku, product.id]));
    for (const { minutesAgo, items, end } of SEED_ORDERS) {
      this.backdate = minutesAgo * 60_000;
      const order = this.createOrder({
        items: items.map(([sku, quantity]) => ({ productId: idBySku.get(sku), quantity })),
      });
      if (end) this.reserve(order.id);
      if (end === "cancel") this.close(order.id, "CANCELLED");
    }
    this.backdate = 0;
  }

  private load(): DemoState | null {
    try {
      const saved = this.storage?.getItem(STORAGE_KEY);
      return saved ? (JSON.parse(saved) as DemoState) : null;
    } catch {
      return null;
    }
  }

  private save() {
    try {
      this.storage?.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch {
      // Storage blocked or full: the demo keeps working in memory.
    }
  }
}
