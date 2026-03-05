import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { IdempotencyKey } from '@/common/idempotency/schemas/idempotency-key.schema';
import { Inventory } from '@/modules/inventory/schemas/inventory.schema';
import { NotificationOutbox } from '@/modules/notifications/schemas/notification-outbox.schema';
import { Notification } from '@/modules/notifications/schemas/notification.schema';
import { Order } from '@/modules/orders/schemas/order.schema';
import { Product } from '@/modules/products/schemas/product.schema';
import { User } from '@/modules/users/schemas/user.schema';

@Module({
  imports: [
    ConfigModule,
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const db = configService.get('POSTGRES_DATABASE');
        return {
          type: 'postgres' as const,
          host: db.HOST,
          port: db.PORT,
          username: db.USER,
          password: db.PASSWORD,
          database: db.NAME,
          ssl: db.SSL ? { rejectUnauthorized: false } : false,
          entities: [
            Product,
            Inventory,
            Order,
            User,
            Notification,
            NotificationOutbox,
            IdempotencyKey,
          ],
          synchronize: true,
          autoLoadEntities: true,
        };
      },
    }),
  ],
})
export class PostgresDatabaseModule {}
