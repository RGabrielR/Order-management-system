import { Injectable } from '@nestjs/common';
import { InventoryRepository } from './inventory.repository';
import { ProductsRepository } from '@/modules/products/products.repository';
import { UpsertInventoryDto } from './dto/upsert-inventory.dto';
import { UpdateInventoryDto } from './dto/update-inventory.dto';
import { AdjustInventoryDto } from './dto/adjust-inventory.dto';
import { toInventoryResponse } from './mappers/inventory.mapper';
import { InventoryResponseDto } from './dto/inventory-response.dto';
import { CustomHttpException } from '@/common/errors/http-exception';
import { errors } from '@/common/errors/error-messages';

@Injectable()
export class InventoryService {
  constructor(
    private readonly inventoryRepository: InventoryRepository,
    private readonly productsRepository: ProductsRepository,
  ) {}

  async getInventory(
    productId: string,
  ): Promise<InventoryResponseDto> {
    await this.ensureProductExists(productId);
    const inventory = await this.inventoryRepository.findByProductId(productId);
    if (!inventory) {
      throw new CustomHttpException(errors.general.notFound);
    }
    return toInventoryResponse(inventory);
  }

  async upsertInventory(
    productId: string,
    dto: UpsertInventoryDto,
  ): Promise<InventoryResponseDto> {
    await this.ensureProductExists(productId);
    const now = new Date();
    const inventory = await this.inventoryRepository.upsertByProductId(
      productId,
      {
        stockAvailable: dto.stockAvailable,
        stockReserved: dto.stockReserved ?? 0,
        createdAt: now,
        updatedAt: now,
      },
    );
    return toInventoryResponse(inventory);
  }

  async updateInventory(
    productId: string,
    dto: UpdateInventoryDto,
  ): Promise<InventoryResponseDto> {
    await this.ensureProductExists(productId);

    const update: UpdateInventoryDto & { updatedAt?: Date } = {};
    if (dto.stockAvailable !== undefined) {
      update.stockAvailable = dto.stockAvailable;
    }
    if (dto.stockReserved !== undefined) {
      update.stockReserved = dto.stockReserved;
    }

    if (Object.keys(update).length === 0) {
      const existing = await this.inventoryRepository.findByProductId(productId);
      if (!existing) {
        throw new CustomHttpException(errors.general.notFound);
      }
      return toInventoryResponse(existing);
    }

    update.updatedAt = new Date();
    const inventory = await this.inventoryRepository.updateByProductId(
      productId,
      update,
    );

    if (!inventory) {
      throw new CustomHttpException(errors.general.notFound);
    }

    return toInventoryResponse(inventory);
  }

  async deleteInventory(productId: string): Promise<void> {
    await this.ensureProductExists(productId);
    const deleted = await this.inventoryRepository.deleteByProductId(productId);
    if (!deleted) {
      throw new CustomHttpException(errors.general.notFound);
    }
  }

  async adjustInventory(
    productId: string,
    dto: AdjustInventoryDto,
  ): Promise<InventoryResponseDto> {
    await this.ensureProductExists(productId);
    const existing = await this.inventoryRepository.findByProductId(productId);
    if (!existing) {
      throw new CustomHttpException(errors.general.notFound);
    }

    const inventory = await this.inventoryRepository.adjustQuantity(
      productId,
      dto.delta,
    );

    if (!inventory) {
      throw new CustomHttpException({
        ...errors.general.badRequest,
        message: {
          en: 'Inventory adjustment would result in negative stock',
          es: 'El ajuste dejaría el stock en negativo',
        },
      });
    }

    return toInventoryResponse(inventory);
  }

  private async ensureProductExists(productId: string) {
    const product = await this.productsRepository.findActiveById(productId);
    if (!product) {
      throw new CustomHttpException(errors.general.notFound);
    }
  }
}
