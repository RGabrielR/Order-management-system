import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';
import { OrdersRepository } from './orders.repository';
import { Order } from './schemas/order.schema';
import { InventoryModule } from '@/modules/inventory/inventory.module';
import { ProductsModule } from '@/modules/products/products.module';
import { NotificationsModule } from '@/modules/notifications/notifications.module';
import { IdempotencyModule } from '@/common/idempotency/idempotency.module';

@Module({
  imports: [
    ProductsModule,
    InventoryModule,
    NotificationsModule,
    IdempotencyModule,
    TypeOrmModule.forFeature([Order]),
  ],
  controllers: [OrdersController],
  providers: [OrdersService, OrdersRepository],
})
export class OrdersModule {}
