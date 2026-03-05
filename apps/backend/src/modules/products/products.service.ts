import { Injectable } from '@nestjs/common';
import { QueryFailedError } from 'typeorm';
import { ProductsRepository } from './products.repository';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { CustomHttpException } from '@/common/errors/http-exception';
import { errors } from '@/common/errors/error-messages';
import { toProductResponse } from './mappers/product.mapper';
import { ProductResponseDto } from './dto/product-response.dto';

@Injectable()
export class ProductsService {
  constructor(private readonly productsRepository: ProductsRepository) {}

  async create(dto: CreateProductDto): Promise<ProductResponseDto> {
    const now = new Date();
    try {
      const product = await this.productsRepository.create({
        sku: dto.sku,
        name: dto.name,
        description: dto.description,
        price: dto.price,
        isActive: true,
        createdAt: now,
        updatedAt: now,
      });
      return toProductResponse(product);
    } catch (error) {
      this.handleMongoError(error);
      throw error;
    }
  }

  async findAll(
    page = 1,
    limit = 20,
    query?: string,
  ): Promise<{
    data: ProductResponseDto[];
    count: number;
    page: number;
    size: number;
  }> {
    const safeLimit = Math.min(limit, 100);
    const skip = (page - 1) * safeLimit;
    const filter = this.buildFilter(query);

    const [products, count] = await Promise.all([
      this.productsRepository.findMany(filter, skip, safeLimit),
      this.productsRepository.count(filter),
    ]);

    return {
      data: products.map(toProductResponse),
      count,
      page,
      size: safeLimit,
    };
  }

  async findById(id: string): Promise<ProductResponseDto> {
    const product = await this.productsRepository.findActiveById(id);
    if (!product) {
      throw new CustomHttpException(errors.general.notFound);
    }

    return toProductResponse(product);
  }

  async update(
    id: string,
    dto: UpdateProductDto,
  ): Promise<ProductResponseDto> {
    const update: Partial<UpdateProductDto> & { updatedAt: Date } = {
      updatedAt: new Date(),
    };

    if (dto.sku !== undefined) {
      update.sku = dto.sku;
    }
    if (dto.name !== undefined) {
      update.name = dto.name;
    }
    if (dto.description !== undefined) {
      update.description = dto.description;
    }
    if (dto.price !== undefined) {
      update.price = dto.price;
    }

    try {
      const product = await this.productsRepository.updateById(id, update);
      if (!product) {
        throw new CustomHttpException(errors.general.notFound);
      }
      return toProductResponse(product);
    } catch (error) {
      this.handleMongoError(error);
      throw error;
    }
  }

  async remove(id: string): Promise<void> {
    const deleted = await this.productsRepository.softDeleteById(id);
    if (!deleted) {
      throw new CustomHttpException(errors.general.notFound);
    }
  }

  private buildFilter(query?: string) {
    return { q: query };
  }

  private handleMongoError(error: unknown) {
    const postgresError = error as QueryFailedError & {
      driverError?: { code?: string };
    };
    if (
      error instanceof QueryFailedError &&
      postgresError.driverError?.code === '23505'
    ) {
      throw new CustomHttpException({
        ...errors.general.conflict,
        message: {
          en: 'SKU already exists',
          es: 'El SKU ya existe',
        },
      });
    }
  }
}
