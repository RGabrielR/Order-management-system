import { Injectable } from '@nestjs/common';
import { NotificationsRepository } from '../notifications.repository';
import { NotificationResponseDto } from '../dto/notification-response.dto';
import { CustomHttpException } from '@/common/errors/http-exception';
import { errors } from '@/common/errors/error-messages';

@Injectable()
export class NotificationsService {
  constructor(private readonly notificationsRepository: NotificationsRepository) {}

  async getByUser(userId: string, limit = 20): Promise<NotificationResponseDto[]> {
    const notifications = await this.notificationsRepository.findByUser(userId, limit);

    return notifications.map((notification) => ({
      id: notification._id,
      userId: notification.userId,
      type: notification.type,
      payload: notification.payload,
      isRead: notification.isRead,
      createdAt: notification.createdAt.toISOString(),
      updatedAt: notification.updatedAt.toISOString(),
    }));
  }

  async markAsRead(
    userId: string,
    notificationId: string,
  ): Promise<NotificationResponseDto> {
    const notification = await this.notificationsRepository.markAsRead(
      userId,
      notificationId,
    );

    if (!notification) {
      throw new CustomHttpException(errors.general.notFound);
    }

    return {
      id: notification._id,
      userId: notification.userId,
      type: notification.type,
      payload: notification.payload,
      isRead: notification.isRead,
      createdAt: notification.createdAt.toISOString(),
      updatedAt: notification.updatedAt.toISOString(),
    };
  }

  async markAllAsRead(userId: string): Promise<{ updatedCount: number }> {
    const updatedCount = await this.notificationsRepository.markAllAsRead(userId);

    return { updatedCount };
  }
}
