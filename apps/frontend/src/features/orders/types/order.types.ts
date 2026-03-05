export type OrderStatus =
  | "PENDING"
  | "RESERVED"
  | "PAYMENT_PENDING"
  | "PAID"
  | "FULFILLED"
  | "CANCELLED"
  | "EXPIRED"
  | "PAYMENT_FAILED";

export type OrderItem = {
  productId: string;
  quantity: number;
  unitPrice?: number;
  subtotal?: number;
};

export type Order = {
  id: string;
  userId: string;
  status: OrderStatus;
  items: OrderItem[];
  totalAmount?: number;
  reservedUntil?: string;
  createdAt: string;
  updatedAt: string;
};

