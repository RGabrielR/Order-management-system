import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Inventory, InventoryDocument } from './schemas/inventory.schema';

@Injectable()
export class InventoryRepository {
  constructor(
    @InjectRepository(Inventory)
    private readonly repo: Repository<Inventory>,
  ) {}

  async findByProductId(productId: string): Promise<InventoryDocument | null> {
    return this.repo.findOne({ where: { productId } });
  }

  async upsertByProductId(
    productId: string,
    data: {
      stockAvailable: number;
      stockReserved?: number;
      updatedAt: Date;
      createdAt: Date;
    },
  ): Promise<InventoryDocument> {
    const existing = await this.findByProductId(productId);
    if (existing) {
      await this.repo.update(
        { productId },
        {
          stockAvailable: data.stockAvailable,
          stockReserved: data.stockReserved ?? 0,
          updatedAt: data.updatedAt,
        },
      );
      return (await this.findByProductId(productId)) as InventoryDocument;
    }

    const entity = this.repo.create({
      productId,
      stockAvailable: data.stockAvailable,
      stockReserved: data.stockReserved ?? 0,
      createdAt: data.createdAt,
      updatedAt: data.updatedAt,
    });
    return this.repo.save(entity);
  }

  async updateByProductId(
    productId: string,
    update: Partial<InventoryDocument>,
  ): Promise<InventoryDocument | null> {
    await this.repo.update({ productId }, update);
    return this.findByProductId(productId);
  }

  async deleteByProductId(productId: string): Promise<boolean> {
    const result = await this.repo.delete({ productId });
    return (result.affected ?? 0) > 0;
  }

  async adjustQuantity(
    productId: string,
    delta: number,
  ): Promise<InventoryDocument | null> {
    const qb = this.repo
      .createQueryBuilder()
      .update(Inventory)
      .set({
        stockAvailable: () => `"stockAvailable" + ${delta}`,
        updatedAt: new Date(),
      })
      .where('"productId" = :productId', { productId });

    if (delta < 0) {
      qb.andWhere('"stockAvailable" >= :required', { required: Math.abs(delta) });
    }

    const result = await qb.returning('*').execute();
    return (result.raw?.[0] as InventoryDocument | undefined) ?? null;
  }

  async reserveStock(
    productId: string,
    quantity: number,
  ): Promise<InventoryDocument | null> {
    if (quantity <= 0) {
      return null;
    }

    const result = await this.repo
      .createQueryBuilder()
      .update(Inventory)
      .set({
        stockAvailable: () => `"stockAvailable" - ${quantity}`,
        stockReserved: () => `"stockReserved" + ${quantity}`,
        updatedAt: new Date(),
      })
      .where('"productId" = :productId', { productId })
      .andWhere('"stockAvailable" >= :quantity', { quantity })
      .returning('*')
      .execute();

    return (result.raw?.[0] as InventoryDocument | undefined) ?? null;
  }

  async releaseReserved(
    productId: string,
    quantity: number,
  ): Promise<InventoryDocument | null> {
    if (quantity <= 0) {
      return null;
    }

    const result = await this.repo
      .createQueryBuilder()
      .update(Inventory)
      .set({
        stockAvailable: () => `"stockAvailable" + ${quantity}`,
        stockReserved: () => `"stockReserved" - ${quantity}`,
        updatedAt: new Date(),
      })
      .where('"productId" = :productId', { productId })
      .andWhere('"stockReserved" >= :quantity', { quantity })
      .returning('*')
      .execute();

    return (result.raw?.[0] as InventoryDocument | undefined) ?? null;
  }
}
