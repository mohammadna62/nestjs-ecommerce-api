import { Module } from '@nestjs/common';
import { OrdersService } from './orders.service.js';
import { OrdersController } from './orders.controller.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Order } from './entities/order.entity.js';
import { OrderItem } from './entities/order-item.entity.js';
import { UsersModule } from '../users/users.module.js';
import { AddressModule } from '../address/address.module.js';
import { ProductsModule } from '../products/products.module.js';
import { HttpModule } from '@nestjs/axios';
import { factorListener } from './listeners/factor.listener.js';
import { smsListener } from '../sms/listeners/sms.listener.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([Order, OrderItem]),
    UsersModule,
    AddressModule,
    ProductsModule,
    HttpModule,
  ],
  controllers: [OrdersController],
  providers: [OrdersService, factorListener, smsListener],
  exports: [OrdersService],
})
export class OrdersModule {}
