import { Test, TestingModule } from '@nestjs/testing';
import { Types } from 'mongoose';
import { OrdersService } from './orders.service';
import { OrdersRepository } from './orders.repository';
import { InventoryRepository } from '@/modules/inventory/inventory.repository';
import { ProductsRepository } from '@/modules/products/products.repository';
import { OrderStatus } from './order-status.enum';
import { NotificationsOutboxService } from '@/modules/notifications/services/notifications-outbox.service';
import { CustomHttpException } from '@/common/errors/http-exception';

describe('OrdersService', () => {
  let service: OrdersService;
  let ordersRepository: jest.Mocked<OrdersRepository>;
  let inventoryRepository: jest.Mocked<InventoryRepository>;
  let productsRepository: jest.Mocked<ProductsRepository>;
  let outboxService: jest.Mocked<NotificationsOutboxService>;

  const userId = '507f1f77bcf86cd799439090';
  const productIdOne = new Types.ObjectId('507f1f77bcf86cd799439091');
  const productIdTwo = new Types.ObjectId('507f1f77bcf86cd799439092');

  beforeEach(async () => {
    const moduleRef: TestingModule = await Test.createTestingModule({
      providers: [
        OrdersService,
        {
          provide: OrdersRepository,
          useValue: {
            create: jest.fn(),
            findById: jest.fn(),
            findByUser: jest.fn(),
            countByUser: jest.fn(),
            updateStatus: jest.fn(),
          },
        },
        {
          provide: InventoryRepository,
          useValue: {
            reserveStock: jest.fn(),
            releaseReserved: jest.fn(),
          },
        },
        {
          provide: ProductsRepository,
          useValue: {
            findActiveById: jest.fn(),
          },
        },
        {
          provide: NotificationsOutboxService,
          useValue: {
            enqueue: jest.fn(),
          },
        },
      ],
    }).compile();

    service = moduleRef.get(OrdersService);
    ordersRepository = moduleRef.get(OrdersRepository);
    inventoryRepository = moduleRef.get(InventoryRepository);
    productsRepository = moduleRef.get(ProductsRepository);
    outboxService = moduleRef.get(NotificationsOutboxService);
  });

  it('creates order in pending status', async () => {
    productsRepository.findActiveById
      .mockResolvedValueOnce({
        _id: productIdOne,
        price: 10,
      } as any)
      .mockResolvedValueOnce({
        _id: productIdTwo,
        price: 5,
      } as any);

    ordersRepository.create.mockImplementation(async (data) => {
      return {
        _id: new Types.ObjectId('507f1f77bcf86cd799439099'),
        userId: data.userId,
        items: data.items,
        status: data.status,
        totalAmount: data.totalAmount,
        createdAt: data.createdAt,
        updatedAt: data.updatedAt,
        version: 0,
      } as any;
    });

    const response = await service.create(userId, {
      items: [
        { productId: productIdOne.toHexString(), quantity: 2 },
        { productId: productIdTwo.toHexString(), quantity: 1 },
      ],
    });

    expect(response.status).toBe(OrderStatus.PENDING);
    expect(ordersRepository.create).toHaveBeenCalledWith(
      expect.objectContaining({ status: OrderStatus.PENDING }),
    );
    expect(outboxService.enqueue).toHaveBeenCalled();
  });

  it('reserves order when stock is sufficient', async () => {
    const orderId = new Types.ObjectId('507f1f77bcf86cd799439100');
    ordersRepository.findById.mockResolvedValue({
      _id: orderId,
      userId: new Types.ObjectId(userId),
      status: OrderStatus.PENDING,
      version: 0,
      items: [
        { productId: productIdOne, quantity: 2 },
        { productId: productIdTwo, quantity: 1 },
      ],
    } as any);

    inventoryRepository.reserveStock
      .mockResolvedValueOnce({} as any)
      .mockResolvedValueOnce({} as any);

    ordersRepository.updateStatus.mockResolvedValue({
      _id: orderId,
      userId: new Types.ObjectId(userId),
      status: OrderStatus.RESERVED,
      version: 1,
      items: [],
      createdAt: new Date('2025-01-01T00:00:00.000Z'),
      updatedAt: new Date('2025-01-01T00:00:00.000Z'),
    } as any);

    const response = await service.reserve(orderId.toHexString(), userId);

    expect(response.status).toBe(OrderStatus.RESERVED);
    expect(inventoryRepository.reserveStock).toHaveBeenCalledTimes(2);
    expect(ordersRepository.updateStatus).toHaveBeenCalledWith(
      orderId,
      0,
      [OrderStatus.PENDING],
      OrderStatus.RESERVED,
      expect.any(Date),
    );
    expect(outboxService.enqueue).toHaveBeenCalled();
  });

  it('rejects reserve when stock is insufficient', async () => {
    const orderId = new Types.ObjectId('507f1f77bcf86cd799439101');
    ordersRepository.findById.mockResolvedValue({
      _id: orderId,
      userId: new Types.ObjectId(userId),
      status: OrderStatus.PENDING,
      version: 0,
      items: [{ productId: productIdOne, quantity: 3 }],
    } as any);

    inventoryRepository.reserveStock.mockResolvedValueOnce(null);

    await expect(
      service.reserve(orderId.toHexString(), userId),
    ).rejects.toBeInstanceOf(CustomHttpException);

    expect(inventoryRepository.releaseReserved).not.toHaveBeenCalled();
  });

  it('returns orders list by user with pagination', async () => {
    const orderId = new Types.ObjectId('507f1f77bcf86cd799439200');
    ordersRepository.findByUser.mockResolvedValue([
      {
        _id: orderId,
        userId: new Types.ObjectId(userId),
        status: OrderStatus.PENDING,
        items: [{ productId: productIdOne, quantity: 1 }],
        totalAmount: 10,
        createdAt: new Date('2026-01-01T00:00:00.000Z'),
        updatedAt: new Date('2026-01-01T00:00:00.000Z'),
      } as any,
    ]);
    ordersRepository.countByUser.mockResolvedValue(1);

    const result = await service.findByUser(userId, 1, 20);

    expect(result.count).toBe(1);
    expect(result.data).toHaveLength(1);
    expect(result.data[0].id).toBe(orderId.toHexString());
    expect(ordersRepository.findByUser).toHaveBeenCalled();
    expect(ordersRepository.countByUser).toHaveBeenCalled();
  });
});
