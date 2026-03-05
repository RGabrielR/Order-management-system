import { Test, TestingModule } from '@nestjs/testing';
import { Types } from 'mongoose';
import { MongoServerError } from 'mongodb';
import { ProductsService } from './products.service';
import { ProductsRepository } from './products.repository';
import { CustomHttpException } from '@/common/errors/http-exception';

describe('ProductsService', () => {
  let service: ProductsService;
  let repository: jest.Mocked<ProductsRepository>;

  const baseProduct = {
    _id: new Types.ObjectId('507f1f77bcf86cd799439011'),
    sku: 'SKU-001',
    name: 'Test product',
    description: 'Description',
    price: 10,
    isActive: true,
    createdAt: new Date('2025-01-01T00:00:00.000Z'),
    updatedAt: new Date('2025-01-02T00:00:00.000Z'),
  };

  beforeEach(async () => {
    const moduleRef: TestingModule = await Test.createTestingModule({
      providers: [
        ProductsService,
        {
          provide: ProductsRepository,
          useValue: {
            create: jest.fn(),
            findMany: jest.fn(),
            count: jest.fn(),
            findActiveById: jest.fn(),
            updateById: jest.fn(),
            softDeleteById: jest.fn(),
          },
        },
      ],
    }).compile();

    service = moduleRef.get(ProductsService);
    repository = moduleRef.get(ProductsRepository);
  });

  it('creates a product', async () => {
    repository.create.mockResolvedValue(baseProduct as any);

    const response = await service.create({
      sku: 'SKU-001',
      name: 'Test product',
      description: 'Description',
      price: 10,
    });

    expect(response).toEqual({
      id: baseProduct._id.toHexString(),
      sku: 'SKU-001',
      name: 'Test product',
      description: 'Description',
      price: 10,
      isActive: true,
      createdAt: '2025-01-01T00:00:00.000Z',
      updatedAt: '2025-01-02T00:00:00.000Z',
    });
  });

  it('throws on duplicate sku', async () => {
    const error = new MongoServerError({ message: 'dup', code: 11000 } as any);
    repository.create.mockRejectedValue(error);

    await expect(
      service.create({ sku: 'SKU-001', name: 'Test product' }),
    ).rejects.toBeInstanceOf(CustomHttpException);
  });

  it('returns paginated products with limit cap', async () => {
    repository.findMany.mockResolvedValue([baseProduct as any]);
    repository.count.mockResolvedValue(1);

    const result = await service.findAll(1, 200, 'SKU');

    expect(result.count).toBe(1);
    expect(result.data).toHaveLength(1);
    expect(repository.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ isActive: true }),
      0,
      100,
    );
  });

  it('throws when product not found', async () => {
    repository.findActiveById.mockResolvedValue(null);

    await expect(service.findById(baseProduct._id)).rejects.toBeInstanceOf(
      CustomHttpException,
    );
  });

  it('throws when update target is missing', async () => {
    repository.updateById.mockResolvedValue(null);

    await expect(
      service.update(baseProduct._id, { name: 'Updated' }),
    ).rejects.toBeInstanceOf(CustomHttpException);
  });

  it('throws when delete target is missing', async () => {
    repository.softDeleteById.mockResolvedValue(false);

    await expect(service.remove(baseProduct._id)).rejects.toBeInstanceOf(
      CustomHttpException,
    );
  });
});
