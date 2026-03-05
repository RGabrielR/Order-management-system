import { OrderDocument } from '../schemas/order.schema';
import { OrderResponseDto } from '../dto/order-response.dto';

export const toOrderResponse = (order: OrderDocument): OrderResponseDto => {
  return {
    id: order._id,
    userId: order.userId,
    status: order.status,
    items: order.items.map((item) => ({
      productId: item.productId,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      subtotal: item.subtotal,
    })),
    totalAmount: order.totalAmount,
    reservedUntil: order.reservedUntil
      ? order.reservedUntil.toISOString()
      : undefined,
    createdAt: order.createdAt.toISOString(),
    updatedAt: order.updatedAt.toISOString(),
  };
};
