import { Injectable, Logger } from '@nestjs/common';
import { OrdersRepository } from './orders.repository';
import { CreateOrderDto } from './dto/create-order.dto';
import { OrderResponseDto } from './dto/order-response.dto';
import { toOrderResponse } from './mappers/order.mapper';
import { OrderStatus } from './order-status.enum';
import { ProductDocument } from '@/modules/products/schemas/product.schema';
import { InventoryRepository } from '@/modules/inventory/inventory.repository';
import { ProductsRepository } from '@/modules/products/products.repository';
import { CustomHttpException } from '@/common/errors/http-exception';
import { errors } from '@/common/errors/error-messages';
import { NotificationsOutboxService } from '@/modules/notifications/services/notifications-outbox.service';
import { NotificationEventType } from '@/modules/notifications/notification-event.enum';

type AggregatedItem = {
  productId: string;
  quantity: number;
};

const RESERVATION_TTL_MS = 15 * 60 * 1000;

@Injectable()
export class OrdersService {
  constructor(
    private readonly ordersRepository: OrdersRepository,
    private readonly inventoryRepository: InventoryRepository,
    private readonly productsRepository: ProductsRepository,
    private readonly outboxService: NotificationsOutboxService,
  ) {}

  async create(userId: string, dto: CreateOrderDto): Promise<OrderResponseDto> {
    const aggregatedItems = this.aggregateItems(dto);
    const products = await this.fetchProducts(aggregatedItems);
    const prices = new Map(products.map((product) => [product._id, product.price]));

    const orderItems = aggregatedItems.map((item) => {
      const price = prices.get(item.productId);
      const subtotal = price !== undefined ? price * item.quantity : undefined;
      return {
        productId: item.productId,
        quantity: item.quantity,
        unitPrice: price,
        subtotal,
      };
    });

    const totalAmount = orderItems.every((item) => item.subtotal !== undefined)
      ? orderItems.reduce((sum, item) => sum + (item.subtotal ?? 0), 0)
      : undefined;

    const order = await this.persistOrder(
      userId,
      orderItems,
      OrderStatus.PENDING,
      totalAmount,
    );
    await this.enqueueOutboxEvents(order);
    await this.enqueueStatusChangedEvent(order);

    return toOrderResponse(order);
  }

  async findByUser(
    userId: string,
    page = 1,
    size = 20,
  ): Promise<{
    data: OrderResponseDto[];
    count: number;
    page: number;
    size: number;
  }> {
    const safeSize = Math.min(size, 100);
    const safePage = Math.max(page, 1);
    const skip = (safePage - 1) * safeSize;

    const [orders, count] = await Promise.all([
      this.ordersRepository.findByUser(userId, skip, safeSize),
      this.ordersRepository.countByUser(userId),
    ]);

    return {
      data: orders.map(toOrderResponse),
      count,
      page: safePage,
      size: safeSize,
    };
  }

  async reserve(orderId: string, userId: string): Promise<OrderResponseDto> {
    const order = await this.ordersRepository.findById(orderId);

    if (!order) {
      throw new CustomHttpException(errors.general.notFound);
    }

    if (order.userId !== userId) {
      throw new CustomHttpException(errors.general.forbidden);
    }

    if (order.status !== OrderStatus.PENDING) {
      throw new CustomHttpException(errors.general.conflict);
    }

    const aggregatedItems = order.items.map((item) => ({
      productId: item.productId,
      quantity: item.quantity,
    }));

    const reservedItems: AggregatedItem[] = [];
    for (const item of aggregatedItems) {
      const updated = await this.inventoryRepository.reserveStock(
        item.productId,
        item.quantity,
      );

      if (!updated) {
        await Promise.all(
          reservedItems.map((reserved) =>
            this.inventoryRepository.releaseReserved(
              reserved.productId,
              reserved.quantity,
            ),
          ),
        );
        throw new CustomHttpException({
          ...errors.general.conflict,
          message: {
            en: 'Insufficient stock to reserve order',
            es: 'Stock insuficiente para reservar la orden',
          },
        });
      }

      reservedItems.push(item);
    }

    const reservedUntil = new Date(Date.now() + RESERVATION_TTL_MS);

    const updatedOrder = await this.ordersRepository.updateStatus(
      order._id,
      order.version ?? 0,
      [OrderStatus.PENDING],
      OrderStatus.RESERVED,
      reservedUntil,
    );

    if (!updatedOrder) {
      await Promise.all(
        reservedItems.map((reserved) =>
          this.inventoryRepository.releaseReserved(
            reserved.productId,
            reserved.quantity,
          ),
        ),
      );
      throw new CustomHttpException(errors.general.conflict);
    }

    await this.enqueueStatusChangedEvent(updatedOrder);
    return toOrderResponse(updatedOrder);
  }

  async cancel(orderId: string, userId: string): Promise<OrderResponseDto> {
    const order = await this.ordersRepository.findById(orderId);

    if (!order) {
      throw new CustomHttpException(errors.general.notFound);
    }

    if (order.userId !== userId) {
      throw new CustomHttpException(errors.general.forbidden);
    }

    const allowed = [OrderStatus.PENDING, OrderStatus.RESERVED];
    if (!allowed.includes(order.status)) {
      throw new CustomHttpException(errors.general.conflict);
    }

    const updatedOrder = await this.ordersRepository.updateStatus(
      order._id,
      order.version ?? 0,
      allowed,
      OrderStatus.CANCELLED,
      null,
    );

    if (!updatedOrder) {
      throw new CustomHttpException(errors.general.conflict);
    }

    if (order.status === OrderStatus.RESERVED) {
      await this.releaseInventory(order.items);
    }

    await this.enqueueStatusChangedEvent(updatedOrder);
    return toOrderResponse(updatedOrder);
  }

  async expire(orderId: string): Promise<OrderResponseDto> {
    const order = await this.ordersRepository.findById(orderId);

    if (!order) {
      throw new CustomHttpException(errors.general.notFound);
    }

    const allowed = [OrderStatus.PENDING, OrderStatus.RESERVED];
    if (!allowed.includes(order.status)) {
      throw new CustomHttpException(errors.general.conflict);
    }

    if (
      order.status === OrderStatus.RESERVED &&
      order.reservedUntil &&
      order.reservedUntil > new Date()
    ) {
      throw new CustomHttpException(errors.general.conflict);
    }

    const updatedOrder = await this.ordersRepository.updateStatus(
      order._id,
      order.version ?? 0,
      allowed,
      OrderStatus.EXPIRED,
      null,
    );

    if (!updatedOrder) {
      throw new CustomHttpException(errors.general.conflict);
    }

    if (order.status === OrderStatus.RESERVED) {
      await this.releaseInventory(order.items);
    }

    await this.enqueueStatusChangedEvent(updatedOrder);
    return toOrderResponse(updatedOrder);
  }

  private aggregateItems(dto: CreateOrderDto): AggregatedItem[] {
    const items = new Map<string, AggregatedItem>();

    for (const item of dto.items) {
      const key = item.productId;
      const existing = items.get(key);
      if (existing) {
        existing.quantity += item.quantity;
      } else {
        items.set(key, {
          productId: item.productId,
          quantity: item.quantity,
        });
      }
    }

    return Array.from(items.values());
  }

  private async fetchProducts(items: AggregatedItem[]): Promise<ProductDocument[]> {
    const products = await Promise.all(
      items.map((item) => this.productsRepository.findActiveById(item.productId)),
    );

    for (const product of products) {
      if (!product) {
        throw new CustomHttpException({
          ...errors.general.notFound,
          message: {
            en: 'Product not found',
            es: 'Producto no encontrado',
          },
        });
      }
    }

    return products as ProductDocument[];
  }

  private async persistOrder(
    userId: string,
    items: {
      productId: string;
      quantity: number;
      unitPrice?: number;
      subtotal?: number;
    }[],
    status: OrderStatus,
    totalAmount?: number,
  ) {
    const now = new Date();
    return this.ordersRepository.create({
      userId,
      items,
      status,
      totalAmount,
      version: 0,
      createdAt: now,
      updatedAt: now,
    });
  }

  private async enqueueOutboxEvents(order: {
    _id: string;
    userId: string;
    status: OrderStatus;
  }) {
    try {
      await this.outboxService.enqueue({
        eventType: NotificationEventType.ORDER_CREATED,
        aggregateType: 'order',
        aggregateId: order._id,
        userId: order.userId,
        payload: {
          orderId: order._id,
          status: order.status,
        },
      });
    } catch (error) {
      const logger = new Logger(OrdersService.name);
      logger.error(
        'Failed to enqueue notification outbox event',
        error instanceof Error ? error.stack : String(error),
      );
    }
  }

  private async enqueueStatusChangedEvent(order: {
    _id: string;
    userId: string;
    status: OrderStatus;
  }) {
    try {
      await this.outboxService.enqueue({
        eventType: NotificationEventType.ORDER_STATUS_CHANGED,
        aggregateType: 'order',
        aggregateId: order._id,
        userId: order.userId,
        payload: {
          orderId: order._id,
          status: order.status,
        },
      });
    } catch (error) {
      const logger = new Logger(OrdersService.name);
      logger.error(
        'Failed to enqueue notification outbox event',
        error instanceof Error ? error.stack : String(error),
      );
    }
  }

  private async releaseInventory(items: { productId: string; quantity: number }[]) {
    await Promise.all(
      items.map((item) =>
        this.inventoryRepository.releaseReserved(item.productId, item.quantity),
      ),
    );
  }
}
