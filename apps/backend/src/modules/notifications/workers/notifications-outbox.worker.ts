import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { NotificationsOutboxService } from '../services/notifications-outbox.service';
import { NotificationOutboxDocument } from '../schemas/notification-outbox.schema';

@Injectable()
export class NotificationsOutboxWorker implements OnModuleInit, OnModuleDestroy {
  private interval: NodeJS.Timeout | null = null;
  private queue: NotificationOutboxDocument[] = [];
  private isProcessing = false;

  constructor(private readonly outboxService: NotificationsOutboxService) {}

  onModuleInit() {
    this.interval = setInterval(() => {
      void this.tick();
    }, 2000);
  }

  onModuleDestroy() {
    if (this.interval) {
      clearInterval(this.interval);
      this.interval = null;
    }
  }

  private async tick() {
    if (this.isProcessing) {
      return;
    }

    this.isProcessing = true;
    try {
      const pending = await this.outboxService.fetchPending(20);
      if (pending.length > 0) {
        await this.outboxService.markProcessing(pending.map((event) => event._id));
        this.queue.push(...pending);
      }

      await this.drainQueue();
    } finally {
      this.isProcessing = false;
    }
  }

  private async drainQueue() {
    while (this.queue.length > 0) {
      const event = this.queue.shift();
      if (!event) {
        continue;
      }

      try {
        await this.outboxService.handleEvent(event);
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Unknown error';
        await this.outboxService.markFailed(event, message);
      }
    }
  }
}
