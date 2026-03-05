import { Test, TestingModule } from '@nestjs/testing';
import { Types } from 'mongoose';
import { NotificationsService } from './notifications.service';
import { NotificationsRepository } from '../notifications.repository';
import { NotificationEventType } from '../notification-event.enum';
import { CustomHttpException } from '@/common/errors/http-exception';

describe('NotificationsService', () => {
  let service: NotificationsService;
  let repository: jest.Mocked<NotificationsRepository>;

  beforeEach(async () => {
    const moduleRef: TestingModule = await Test.createTestingModule({
      providers: [
        NotificationsService,
        {
          provide: NotificationsRepository,
          useValue: {
            findByUser: jest.fn(),
            markAsRead: jest.fn(),
            markAllAsRead: jest.fn(),
          },
        },
      ],
    }).compile();

    service = moduleRef.get(NotificationsService);
    repository = moduleRef.get(NotificationsRepository);
  });

  it('returns notifications by user', async () => {
    const userId = new Types.ObjectId('507f1f77bcf86cd799439011');
    const notificationId = new Types.ObjectId('507f1f77bcf86cd799439012');

    repository.findByUser.mockResolvedValue([
      {
        _id: notificationId,
        userId,
        type: NotificationEventType.ORDER_CREATED,
        payload: { orderId: 'o1' },
        isRead: false,
        createdAt: new Date('2026-01-01T00:00:00.000Z'),
        updatedAt: new Date('2026-01-01T00:00:00.000Z'),
      } as any,
    ]);

    const result = await service.getByUser(userId.toHexString(), 10);

    expect(result).toHaveLength(1);
    expect(result[0].id).toBe(notificationId.toHexString());
    expect(result[0].isRead).toBe(false);
  });

  it('marks one notification as read', async () => {
    const userId = new Types.ObjectId('507f1f77bcf86cd799439011');
    const notificationId = new Types.ObjectId('507f1f77bcf86cd799439012');

    repository.markAsRead.mockResolvedValue({
      _id: notificationId,
      userId,
      type: NotificationEventType.ORDER_STATUS_CHANGED,
      payload: { status: 'RESERVED' },
      isRead: true,
      createdAt: new Date('2026-01-01T00:00:00.000Z'),
      updatedAt: new Date('2026-01-01T01:00:00.000Z'),
    } as any);

    const result = await service.markAsRead(
      userId.toHexString(),
      notificationId.toHexString(),
    );

    expect(result.isRead).toBe(true);
    expect(repository.markAsRead).toHaveBeenCalled();
  });

  it('throws not found when notification does not exist', async () => {
    repository.markAsRead.mockResolvedValue(null);

    await expect(
      service.markAsRead(
        '507f1f77bcf86cd799439011',
        '507f1f77bcf86cd799439012',
      ),
    ).rejects.toBeInstanceOf(CustomHttpException);
  });

  it('marks all notifications as read', async () => {
    repository.markAllAsRead.mockResolvedValue(4);

    const result = await service.markAllAsRead(
      '507f1f77bcf86cd799439011',
    );

    expect(result.updatedCount).toBe(4);
    expect(repository.markAllAsRead).toHaveBeenCalled();
  });
});
