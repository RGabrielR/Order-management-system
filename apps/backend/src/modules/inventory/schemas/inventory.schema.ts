import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity({ name: 'inventories' })
export class Inventory {
  @PrimaryGeneratedColumn('uuid')
  _id: string;

  @Column({ type: 'uuid', unique: true })
  productId: string;

  @Column({ type: 'int' })
  stockAvailable: number;

  @Column({ type: 'int', default: 0 })
  stockReserved?: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

export type InventoryDocument = Inventory;
