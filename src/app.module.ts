import { MiddlewareConsumer, Module } from '@nestjs/common';
import { fileURLToPath } from 'node:url';
import { TypeOrmModule } from '@nestjs/typeorm';
import { dirname, join } from 'node:path';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { ConfigModule } from '@nestjs/config';
import { UsersModule } from './users/users.module.js';
import { AuthModule } from './auth/auth.module.js';

import { AddressModule } from './address/address.module.js';
import { TicketsModule } from './tickets/tickets.module.js';
import { ProductsModule } from './products/products.module.js';
import { CategoriesModule } from './categories/categories.module.js';
import { OrdersModule } from './orders/orders.module.js';
import { LoggerMiddleware } from './middlewares/logger/logger.middleware.js';
import { IpTrackerModule } from './ip-tracker/ip-tracker.module.js';
import { IpTrackerMiddleware } from './ip-tracker/ip-tracker.middleware.js';
import { BodyLoggerMiddleware } from './middlewares/body-logger/body-logger.middleware.js';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { JwtAuthGuard } from './auth/guards/jwt-auth.guard.js';
import { RolesGuard } from './auth/guards/roles.guard.js';
import { SeederModule } from './seeder/seeder.module.js';
import { LoggingInterceptor } from './interceptors/logging.interceptor.js';
import { ResponseFormatInterceptor } from './interceptors/response-formatter.interceptor.js';
import { ScheduleModule } from '@nestjs/schedule';
import { TasksModule } from './tasks/tasks.module.js';
import { BullModule } from '@nestjs/bull';
import { SmsModule } from './sms/sms.module.js';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { WeathersModule } from './weathers/weathers.module.js';
import { CacheModule } from '@nestjs/cache-manager';
import { ConfigService } from '@nestjs/config';
import { createKeyv } from '@keyv/redis';
import { RedisService } from './redis/redis.service.js';
import { RedisModule } from './redis/redis.module.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

@Module({
  imports: [
    //* Config
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    // Redis Connection
    CacheModule.registerAsync({
      isGlobal: true,
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        stores: [
          createKeyv(
            configService.get<string>('REDIS_URL') ?? 'redis://localhost:6379',
          ),
        ],
        ttl: 3600000,
      }),
    }),
    //* Event Handler
    EventEmitterModule.forRoot(),
    //* Task scheduling
    ScheduleModule.forRoot(),
    //*DB connection
    TypeOrmModule.forRoot({
      type: 'mysql',
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT),
      username: process.env.DB_USERNAME,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_DATABASE,
      entities: [join(__dirname, '/**/entities/*.entity{.ts,.js}')],
      synchronize: true,
    }),
    //* Bull
    BullModule.forRoot({
      redis: {
        host: 'localhost',
        port: 6379,
      },
    }),

    //* Modules
    AuthModule,
    AddressModule,
    TicketsModule,
    ProductsModule,
    CategoriesModule,
    OrdersModule,
    IpTrackerModule,
    SeederModule,
    TasksModule,
    SmsModule,
    WeathersModule,
    RedisModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: LoggingInterceptor,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: ResponseFormatInterceptor,
    },
  ],
})
export class AppModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(LoggerMiddleware, IpTrackerMiddleware, BodyLoggerMiddleware)
      .forRoutes('*');
  }
}
