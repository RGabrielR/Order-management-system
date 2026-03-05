import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
} from 'typeorm';

@Entity({ name: 'idempotency_keys' })
@Unique(['key', 'userId', 'route'])
export class IdempotencyKey {
  @PrimaryGeneratedColumn('uuid')
  _id: string;

  @Column({ type: 'varchar', length: 255 })
  key: string;

  @Column({ type: 'uuid' })
  userId: string;

  @Column({ type: 'varchar', length: 255 })
  route: string;

  @Column({ type: 'varchar', length: 128 })
  requestHash: string;

  @Column({ type: 'int', nullable: true })
  statusCode?: number;

  @Column({ type: 'jsonb', nullable: true })
  responseBody?: Record<string, unknown>;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

export type IdempotencyKeyDocument = IdempotencyKey;
