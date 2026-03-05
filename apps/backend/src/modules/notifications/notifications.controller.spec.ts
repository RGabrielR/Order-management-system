import { Test, TestingModule } from '@nestjs/testing';
import { NotificationsController } from './notifications.controller';
import { NotificationsService } from './services/notifications.service';
import { NotificationEventType } from './notification-event.enum';

describe('NotificationsController', () => {
  let controller: NotificationsController;
  let service: jest.Mocked<NotificationsService>;

  beforeEach(async () => {
    const moduleRef: TestingModule = await Test.createTestingModule({
      controllers: [NotificationsController],
      providers: [
        {
          provide: NotificationsService,
          useValue: {
            getByUser: jest.fn(),
            markAsRead: jest.fn(),
            markAllAsRead: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = moduleRef.get(NotificationsController);
    service = moduleRef.get(NotificationsService);
  });

  it('returns notifications list', async () => {
    service.getByUser.mockResolvedValue([
      {
        id: '507f1f77bcf86cd799439012',
        userId: '507f1f77bcf86cd799439011',
        type: NotificationEventType.ORDER_CREATED,
        payload: { orderId: 'o1' },
        isRead: false,
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
      },
    ]);

    const response = await controller.getNotifications(
      { user: { id: '507f1f77bcf86cd799439011' } } as any,
      '20',
    );

    expect(response.status).toBe(200);
    expect(service.getByUser).toHaveBeenCalledWith(
      '507f1f77bcf86cd799439011',
      20,
    );
  });

  it('marks notification as read', async () => {
    service.markAsRead.mockResolvedValue({
      id: '507f1f77bcf86cd799439012',
      userId: '507f1f77bcf86cd799439011',
      type: NotificationEventType.ORDER_STATUS_CHANGED,
      payload: { status: 'RESERVED' },
      isRead: true,
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    });

    const response = await controller.markAsRead(
      { user: { id: '507f1f77bcf86cd799439011' } } as any,
      '507f1f77bcf86cd799439012',
    );

    expect(response.status).toBe(200);
    expect(service.markAsRead).toHaveBeenCalledWith(
      '507f1f77bcf86cd799439011',
      '507f1f77bcf86cd799439012',
    );
  });

  it('marks all notifications as read', async () => {
    service.markAllAsRead.mockResolvedValue({ updatedCount: 3 });

    const response = await controller.markAllAsRead(
      { user: { id: '507f1f77bcf86cd799439011' } } as any,
    );

    expect(response.status).toBe(200);
    expect(service.markAllAsRead).toHaveBeenCalledWith(
      '507f1f77bcf86cd799439011',
    );
  });
});
