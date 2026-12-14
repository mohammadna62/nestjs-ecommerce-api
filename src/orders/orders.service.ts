
import {
  BadRequestException,
  Injectable,
  NotFoundException,
  HttpException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { HttpService } from '@nestjs/axios';
import { lastValueFrom } from 'rxjs';
import { EventEmitter2 } from '@nestjs/event-emitter';

import { CreateOrderDto } from './dto/create-order.dto.js';
import { UpdateOrderDto } from './dto/update-order.dto.js';
import { Order } from './entities/order.entity.js';
import { OrderItem } from './entities/order-item.entity.js';
import { OrderStatus } from './enums/order-status.enum.js';

import { UsersService } from '../users/users.service.js';
import { AddressService } from '../address/address.service.js';
import { ProductsService } from '../products/products.service.js';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private readonly OrderRepository: Repository<Order>,

    @InjectRepository(OrderItem)
    private readonly OrderItemRepository: Repository<OrderItem>,

    private readonly userService: UsersService,
    private readonly addressService: AddressService,
    private readonly productService: ProductsService,
    private readonly httpService: HttpService,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  async create(userId: number, createOrderDto: CreateOrderDto) {
    try {
      const user = await this.userService.findOne(userId);

      const address = await this.addressService.findOneByUser(
        createOrderDto.addressId,
        userId,
      );

      const newOrder = this.OrderRepository.create({
        user,
        address,
        discount_code: createOrderDto.discount_code || null,
        status: OrderStatus.PENDING,
        paid_time: null,
      });

      const saveOrder = await this.OrderRepository.save(newOrder);

      let totalPrice = 0;

      if (createOrderDto.items?.length) {
        const orderItems = createOrderDto.items.map(async (item) => {
          const product = await this.productService.findOne(item.productId);

          const quantity = 1;
          const unitPrice = product.price;

          totalPrice += unitPrice * quantity;

          const orderItem = this.OrderItemRepository.create({
            order: saveOrder,
            product,
            quantity,
            unit_price: unitPrice,
          });

          return this.OrderItemRepository.save(orderItem);
        });

        await Promise.all(orderItems);
      }

      await this.OrderRepository.update(
        { id: saveOrder.id },
        { total_price: totalPrice },
      );

      const orderCompleteData = await this.OrderRepository.findOne({
        where: { id: saveOrder.id },
        relations: {
          user: true,
          address: true,
          items: {
            product: true,
          },
        },
      });

      if (!orderCompleteData) {
        throw new NotFoundException('Order not found');
      }

      this.eventEmitter.emit('factor.create', orderCompleteData);

      this.eventEmitter.emit('sms.send', {
        message: 'Your order has been created successfully.',
        mobile: user.mobile,
      });

      return orderCompleteData;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      throw new BadRequestException('Error creating order');
    }
  }

  async findAll(limit: number, page: number) {
    const [result, total] = await this.OrderRepository
      .createQueryBuilder('order')
      .leftJoinAndSelect('order.items', 'items')
      .leftJoinAndSelect('items.product', 'product')
      .leftJoinAndSelect('order.user', 'user')
      .leftJoinAndSelect('order.address', 'address')
      .orderBy('order.created_at', 'DESC')
      .take(limit)
      .skip((page - 1) * limit)
      .getManyAndCount();

    return {
      data: result,
      total,
      page,
      limit,
    };
  }

  async findOne(id: number) {
    const order = await this.OrderRepository.findOne({
      where: { id },
      relations: {
        items: {
          product: true,
        },
        user: true,
        address: true,
      },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    return order;
  }

  async update(id: number, updateOrderDto: UpdateOrderDto) {
    const order = await this.findOne(id);

    if (updateOrderDto.addressId) {
      order.address = await this.addressService.findOne(
        updateOrderDto.addressId,
      );
    }

    return this.OrderRepository.save(order);
  }

  async remove(id: number) {
    const order = await this.findOne(id);
    return this.OrderRepository.remove(order);
  }

  async startPayment(orderId: number) {
    try {
      const order = await this.findOne(orderId);

      const response = await lastValueFrom(
        this.httpService.post('https://gateway.zibal.ir/v1/request', {
          merchant: process.env.ZIBAL_MERCHANT,
          amount: order.total_price * 10,
          callbackUrl: 'http://localhost',
          orderId,
        }),
      );

      return response.data;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      throw new BadRequestException('Error starting payment');
    }
  }

  async verifyPayment(trackId: number, orderId: number) {
    try {
      const response = await lastValueFrom(
        this.httpService.post('https://gateway.zibal.ir/v1/verify', {
          merchant: process.env.ZIBAL_MERCHANT,
          trackId,
        }),
      );

      if (response.data.result === 100) {
        const order = await this.findOne(orderId);

        order.status = OrderStatus.COMPLETED;
        order.paid_time = new Date();

        await this.OrderRepository.save(order);
      }

      return response.data;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      throw new BadRequestException('Error verifying payment');
    }
  }
}
