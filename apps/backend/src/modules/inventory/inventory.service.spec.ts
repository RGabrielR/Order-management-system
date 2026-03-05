import { Test, TestingModule } from '@nestjs/testing';
import { Types } from 'mongoose';
import { InventoryService } from './inventory.service';
import { InventoryRepository } from './inventory.repository';
import { ProductsRepository } from '@/modules/products/products.repository';
import { CustomHttpException } from '@/common/errors/http-exception';

describe('InventoryService', () => {
  let service: InventoryService;
  let inventoryRepository: jest.Mocked<InventoryRepository>;
  let productsRepository: jest.Mocked<ProductsRepository>;

  const productId = new Types.ObjectId('507f1f77bcf86cd799439011');
  const product = {
    _id: productId,
    sku: 'SKU-001',
    name: 'Test product',
    isActive: true,
    createdAt: new Date('2025-01-01T00:00:00.000Z'),
    updatedAt: new Date('2025-01-02T00:00:00.000Z'),
  };
  const inventory = {
    _id: new Types.ObjectId('507f1f77bcf86cd799439012'),
    productId,
    stockAvailable: 5,
    stockReserved: 0,
    createdAt: new Date('2025-01-03T00:00:00.000Z'),
    updatedAt: new Date('2025-01-04T00:00:00.000Z'),
  };

  beforeEach(async () => {
    const moduleRef: TestingModule = await Test.createTestingModule({
      providers: [
        InventoryService,
        {
          provide: InventoryRepository,
          useValue: {
            findByProductId: jest.fn(),
            upsertByProductId: jest.fn(),
            updateByProductId: jest.fn(),
            deleteByProductId: jest.fn(),
            adjustQuantity: jest.fn(),
          },
        },
        {
          provide: ProductsRepository,
          useValue: {
            findActiveById: jest.fn(),
          },
        },
      ],
    }).compile();

    service = moduleRef.get(InventoryService);
    inventoryRepository = moduleRef.get(InventoryRepository);
    productsRepository = moduleRef.get(ProductsRepository);
  });

  it('returns inventory details', async () => {
    productsRepository.findActiveById.mockResolvedValue(product as any);
    inventoryRepository.findByProductId.mockResolvedValue(inventory as any);

    const response = await service.getInventory(productId);

    expect(response).toEqual({
      id: inventory._id.toHexString(),
      productId: productId.toHexString(),
      stockAvailable: 5,
      stockReserved: 0,
      createdAt: '2025-01-03T00:00:00.000Z',
      updatedAt: '2025-01-04T00:00:00.000Z',
    });
  });

  it('throws when inventory not found', async () => {
    productsRepository.findActiveById.mockResolvedValue(product as any);
    inventoryRepository.findByProductId.mockResolvedValue(null);

    await expect(service.getInventory(productId)).rejects.toBeInstanceOf(
      CustomHttpException,
    );
  });

  it('upserts inventory', async () => {
    productsRepository.findActiveById.mockResolvedValue(product as any);
    inventoryRepository.upsertByProductId.mockResolvedValue(inventory as any);

    const response = await service.upsertInventory(productId, {
      stockAvailable: 5,
      stockReserved: 0,
    });

    expect(response.productId).toBe(productId.toHexString());
    expect(inventoryRepository.upsertByProductId).toHaveBeenCalled();
  });

  it('returns existing inventory on empty update', async () => {
    productsRepository.findActiveById.mockResolvedValue(product as any);
    inventoryRepository.findByProductId.mockResolvedValue(inventory as any);

    const response = await service.updateInventory(productId, {});

    expect(response.id).toBe(inventory._id.toHexString());
    expect(inventoryRepository.updateByProductId).not.toHaveBeenCalled();
  });

  it('throws when update target missing', async () => {
    productsRepository.findActiveById.mockResolvedValue(product as any);
    inventoryRepository.findByProductId.mockResolvedValue(null);

    await expect(service.updateInventory(productId, {})).rejects.toBeInstanceOf(
      CustomHttpException,
    );
  });

  it('throws when adjustment would go negative', async () => {
    productsRepository.findActiveById.mockResolvedValue(product as any);
    inventoryRepository.findByProductId.mockResolvedValue(inventory as any);
    inventoryRepository.adjustQuantity.mockResolvedValue(null);

    await expect(
      service.adjustInventory(productId, { delta: -10 }),
    ).rejects.toBeInstanceOf(CustomHttpException);
  });

  it('throws when delete target missing', async () => {
    productsRepository.findActiveById.mockResolvedValue(product as any);
    inventoryRepository.deleteByProductId.mockResolvedValue(false);

    await expect(service.deleteInventory(productId)).rejects.toBeInstanceOf(
      CustomHttpException,
    );
  });

  it('throws when product does not exist', async () => {
    productsRepository.findActiveById.mockResolvedValue(null);

    await expect(service.getInventory(productId)).rejects.toBeInstanceOf(
      CustomHttpException,
    );
  });
});
