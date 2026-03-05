import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Notification, NotificationDocument } from './schemas/notification.schema';
import {
  NotificationOutbox,
  NotificationOutboxDocument,
} from './schemas/notification-outbox.schema';
import { OutboxStatus } from './outbox-status.enum';
import { NotificationEventType } from './notification-event.enum';

@Injectable()
export class NotificationsRepository {
  constructor(
    @InjectRepository(Notification)
    private readonly repo: Repository<Notification>,
  ) {}

  async create(data: Partial<NotificationDocument>): Promise<NotificationDocument> {
    const entity = this.repo.create(data);
    return this.repo.save(entity);
  }

  async findByUser(userId: string, limit = 20): Promise<NotificationDocument[]> {
    return this.repo.find({
      where: { userId },
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }

  async markAsRead(
    userId: string,
    notificationId: string,
  ): Promise<NotificationDocument | null> {
    await this.repo.update({ _id: notificationId, userId }, { isRead: true });
    return this.repo.findOne({ where: { _id: notificationId, userId } });
  }

  async markAllAsRead(userId: string): Promise<number> {
    const result = await this.repo.update({ userId, isRead: false }, { isRead: true });
    return result.affected ?? 0;
  }
}

@Injectable()
export class NotificationsOutboxRepository {
  constructor(
    @InjectRepository(NotificationOutbox)
    private readonly repo: Repository<NotificationOutbox>,
  ) {}

  async createEvent(data: {
    eventType: NotificationEventType;
    aggregateType: string;
    aggregateId: string;
    userId: string;
    payload?: Record<string, unknown>;
  }): Promise<NotificationOutboxDocument> {
    const entity = this.repo.create({
      ...data,
      status: OutboxStatus.PENDING,
      attempts: 0,
    });
    return this.repo.save(entity);
  }

  async findPending(limit = 20): Promise<NotificationOutboxDocument[]> {
    return this.repo.find({
      where: { status: OutboxStatus.PENDING },
      order: { createdAt: 'ASC' },
      take: limit,
    });
  }

  async markProcessing(ids: string[]): Promise<void> {
    if (ids.length === 0) {
      return;
    }
    await this.repo.update(
      { _id: In(ids), status: OutboxStatus.PENDING },
      { status: OutboxStatus.PROCESSING },
    );
  }

  async markDone(id: string): Promise<void> {
    await this.repo.update({ _id: id }, { status: OutboxStatus.DONE });
  }

  async markFailed(id: string, error: string): Promise<void> {
    await this.repo
      .createQueryBuilder()
      .update(NotificationOutbox)
      .set({
        status: OutboxStatus.FAILED,
        lastError: error,
        attempts: () => '"attempts" + 1',
      })
      .where('"_id" = :id', { id })
      .execute();
  }
}
