import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order, OrderDocument } from './schemas/order.schema';

@Injectable()
export class OrdersRepository {
  constructor(
    @InjectRepository(Order)
    private readonly repo: Repository<Order>,
  ) {}

  async create(data: Partial<OrderDocument>): Promise<OrderDocument> {
    const entity = this.repo.create(data);
    return this.repo.save(entity);
  }

  async findById(id: string): Promise<OrderDocument | null> {
    return this.repo.findOne({ where: { _id: id } });
  }

  async findByUser(
    userId: string,
    skip: number,
    limit: number,
  ): Promise<OrderDocument[]> {
    return this.repo.find({
      where: { userId },
      order: { createdAt: 'DESC' },
      skip,
      take: limit,
    });
  }

  async countByUser(userId: string): Promise<number> {
    return this.repo.count({ where: { userId } });
  }

  async updateStatus(
    id: string,
    expectedVersion: number,
    allowedStatuses: OrderDocument['status'][],
    nextStatus: OrderDocument['status'],
    reservedUntil?: Date | null,
  ): Promise<OrderDocument | null> {
    const setPayload: Record<string, unknown> = {
      status: nextStatus,
      updatedAt: new Date(),
    };
    if (reservedUntil !== undefined) {
      setPayload.reservedUntil = reservedUntil;
    }

    const result = await this.repo
      .createQueryBuilder()
      .update(Order)
      .set({
        ...setPayload,
        version: () => '"version" + 1',
      })
      .where('"_id" = :id', { id })
      .andWhere('"status" IN (:...allowedStatuses)', { allowedStatuses })
      .andWhere('"version" = :expectedVersion', { expectedVersion })
      .returning('*')
      .execute();

    return (result.raw?.[0] as OrderDocument | undefined) ?? null;
  }
}
