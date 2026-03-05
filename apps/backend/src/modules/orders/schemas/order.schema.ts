import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { OrderStatus } from '../order-status.enum';

export class OrderItem {
  productId: string;
  quantity: number;
  unitPrice?: number;
  subtotal?: number;
}

@Entity({ name: 'orders' })
export class Order {
  @PrimaryGeneratedColumn('uuid')
  _id: string;

  @Column({ type: 'uuid' })
  userId: string;

  @Column({ type: 'jsonb' })
  items: OrderItem[];

  @Column({ type: 'varchar', length: 32 })
  status: OrderStatus;

  @Column({ type: 'numeric', nullable: true })
  totalAmount?: number;

  @Column({ type: 'timestamp with time zone', nullable: true })
  reservedUntil?: Date;

  @Column({ type: 'int', default: 0 })
  version: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

export type OrderDocument = Order;
