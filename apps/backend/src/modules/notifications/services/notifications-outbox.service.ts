import { Injectable } from '@nestjs/common';
import { NotificationsOutboxRepository, NotificationsRepository } from '../notifications.repository';
import { NotificationEventType } from '../notification-event.enum';
import { NotificationOutboxDocument } from '../schemas/notification-outbox.schema';

@Injectable()
export class NotificationsOutboxService {
  constructor(
    private readonly outboxRepository: NotificationsOutboxRepository,
    private readonly notificationsRepository: NotificationsRepository,
  ) {}

  async enqueue(event: {
    eventType: NotificationEventType;
    aggregateType: string;
    aggregateId: string;
    userId: string;
    payload?: Record<string, unknown>;
  }) {
    await this.outboxRepository.createEvent(event);
  }

  async fetchPending(limit = 20): Promise<NotificationOutboxDocument[]> {
    return this.outboxRepository.findPending(limit);
  }

  async markProcessing(ids: string[]): Promise<void> {
    await this.outboxRepository.markProcessing(ids);
  }

  async handleEvent(event: NotificationOutboxDocument): Promise<void> {
    await this.notificationsRepository.create({
      userId: event.userId,
      type: event.eventType,
      payload: event.payload,
      isRead: false,
    });
    await this.outboxRepository.markDone(event._id);
  }

  async markFailed(event: NotificationOutboxDocument, error: string): Promise<void> {
    await this.outboxRepository.markFailed(event._id, error);
  }
}
