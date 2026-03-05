import { Test, TestingModule } from '@nestjs/testing';
import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';
import { IdempotencyService } from '@/common/idempotency/idempotency.service';
import { OrderStatus } from './order-status.enum';

describe('OrdersController', () => {
  let controller: OrdersController;
  let ordersService: jest.Mocked<OrdersService>;

  beforeEach(async () => {
    const moduleRef: TestingModule = await Test.createTestingModule({
      controllers: [OrdersController],
      providers: [
        {
          provide: OrdersService,
          useValue: {
            findByUser: jest.fn(),
            create: jest.fn(),
            reserve: jest.fn(),
            cancel: jest.fn(),
            expire: jest.fn(),
          },
        },
        {
          provide: IdempotencyService,
          useValue: {
            execute: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = moduleRef.get(OrdersController);
    ordersService = moduleRef.get(OrdersService);
  });

  it('returns paginated orders list for authenticated user', async () => {
    ordersService.findByUser.mockResolvedValue({
      data: [
        {
          id: '507f1f77bcf86cd799439011',
          userId: '507f1f77bcf86cd799439012',
          status: OrderStatus.PENDING,
          items: [],
          createdAt: '2026-01-01T00:00:00.000Z',
          updatedAt: '2026-01-01T00:00:00.000Z',
        },
      ],
      count: 1,
      page: 1,
      size: 20,
    });

    const response = await controller.findByUser(
      { user: { id: '507f1f77bcf86cd799439012' } } as any,
      { page: 1, size: 20 },
    );

    expect(response.status).toBe(200);
    expect(response.message).toBe('Orders list');
    expect(ordersService.findByUser).toHaveBeenCalledWith(
      '507f1f77bcf86cd799439012',
      1,
      20,
    );
  });
});
