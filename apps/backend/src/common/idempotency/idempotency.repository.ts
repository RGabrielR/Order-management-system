import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  IdempotencyKey,
  IdempotencyKeyDocument,
} from './schemas/idempotency-key.schema';

@Injectable()
export class IdempotencyRepository {
  constructor(
    @InjectRepository(IdempotencyKey)
    private readonly repo: Repository<IdempotencyKey>,
  ) {}

  async findByKey(
    key: string,
    userId: string,
    route: string,
  ): Promise<IdempotencyKeyDocument | null> {
    return this.repo.findOne({ where: { key, userId, route } });
  }

  async create(data: {
    key: string;
    userId: string;
    route: string;
    requestHash: string;
  }): Promise<IdempotencyKeyDocument> {
    const entity = this.repo.create({
      key: data.key,
      userId: data.userId,
      route: data.route,
      requestHash: data.requestHash,
    });
    return this.repo.save(entity);
  }

  async saveResult(
    id: string,
    statusCode: number,
    responseBody: Record<string, unknown>,
  ): Promise<void> {
    await this.repo.update(
      { _id: id },
      { statusCode, responseBody: responseBody as any, updatedAt: new Date() },
    );
  }
}
