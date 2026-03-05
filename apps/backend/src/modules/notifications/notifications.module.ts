import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NotificationsController } from './notifications.controller';
import { NotificationsRepository, NotificationsOutboxRepository } from './notifications.repository';
import { NotificationsService } from './services/notifications.service';
import { NotificationsOutboxService } from './services/notifications-outbox.service';
import { NotificationsOutboxWorker } from './workers/notifications-outbox.worker';
import { Notification } from './schemas/notification.schema';
import { NotificationOutbox } from './schemas/notification-outbox.schema';

@Module({
  imports: [TypeOrmModule.forFeature([Notification, NotificationOutbox])],
  controllers: [NotificationsController],
  providers: [
    NotificationsRepository,
    NotificationsOutboxRepository,
    NotificationsService,
    NotificationsOutboxService,
    NotificationsOutboxWorker,
  ],
  exports: [NotificationsOutboxService],
})
export class NotificationsModule {}
