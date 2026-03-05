import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, Repository } from 'typeorm';
import { Product, ProductDocument } from './schemas/product.schema';

@Injectable()
export class ProductsRepository {
  constructor(
    @InjectRepository(Product)
    private readonly repo: Repository<Product>,
  ) {}

  async create(data: Partial<ProductDocument>): Promise<ProductDocument> {
    const entity = this.repo.create(data);
    return this.repo.save(entity);
  }

  async findActiveById(id: string): Promise<ProductDocument | null> {
    return this.repo.findOne({ where: { _id: id, isActive: true } });
  }

  async findMany(
    filter: { q?: string },
    skip: number,
    limit: number,
  ): Promise<ProductDocument[]> {
    const query = this.repo
      .createQueryBuilder('product')
      .where('product.isActive = :isActive', { isActive: true });

    if (filter.q) {
      query.andWhere('(product.sku ILIKE :q OR product.name ILIKE :q)', {
        q: `%${filter.q}%`,
      });
    }

    return query
      .orderBy('product.createdAt', 'DESC')
      .skip(skip)
      .take(limit)
      .getMany();
  }

  async count(filter: { q?: string }): Promise<number> {
    const where = filter.q
      ? [
          { isActive: true, sku: ILike(`%${filter.q}%`) },
          { isActive: true, name: ILike(`%${filter.q}%`) },
        ]
      : { isActive: true };
    return this.repo.count({ where });
  }

  async updateById(
    id: string,
    update: Partial<ProductDocument>,
  ): Promise<ProductDocument | null> {
    await this.repo.update({ _id: id, isActive: true }, update);
    return this.findActiveById(id);
  }

  async softDeleteById(id: string): Promise<boolean> {
    const result = await this.repo.update(
      { _id: id, isActive: true },
      { isActive: false, updatedAt: new Date() },
    );
    return (result.affected ?? 0) > 0;
  }
}
