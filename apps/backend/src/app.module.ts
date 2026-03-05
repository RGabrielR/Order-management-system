import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER } from '@nestjs/core';
import { configLoader } from '@/config/config-loader';
import { GlobalExceptionFilter } from '@/common/filters/global-exception.filters';
import { RequestContextMiddleware } from '@/common/middlewares/request-context.middleware';
import { LoggerModule } from '@/logger/logger.module';
import { PostgresDatabaseModule } from '@/database/postgres-database.module';
import { AuthModule } from '@/modules/auth/auth.module';
import { HealthModule } from '@/modules/health/health.module';
import { ProductsModule } from '@/modules/products/products.module';
import { InventoryModule } from '@/modules/inventory/inventory.module';
import { UsersModule } from '@/modules/users/users.module';
import { OrdersModule } from '@/modules/orders/orders.module';
import { NotificationsModule } from '@/modules/notifications/notifications.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      load: [configLoader],
      isGlobal: true,
    }),
    LoggerModule,
    PostgresDatabaseModule,
    AuthModule,
    HealthModule,
    ProductsModule,
    InventoryModule,
    UsersModule,
    OrdersModule,
    NotificationsModule,
  ],
  providers: [
    {
      provide: APP_FILTER,
      useClass: GlobalExceptionFilter,
    },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RequestContextMiddleware).forRoutes('*');
  }
}
