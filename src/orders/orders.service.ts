import {
  BadRequestException,
  Injectable,
  NotFoundException,
  HttpException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateOrderDto } from './dto/create-order.dto.js';
import { UpdateOrderDto } from './dto/update-order.dto.js';
import { Order } from './entities/order.entity.js';
import { OrderItem } from './entities/order-item.entity.js';
import { OrderStatus } from './enums/order-status.enum.js';
import { UsersService } from '../users/users.service.js';
import { AddressService } from '../address/address.service.js';
import { ProductsService } from '../products/products.service.js';
import { HttpService } from '@nestjs/axios';
import { AxiosRequestConfig } from 'axios';
import { firstValueFrom, lastValueFrom } from 'rxjs';
import { EventEmitter2 } from '@nestjs/event-emitter';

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
    private eventEmitter : EventEmitter2
  ) {}

  async create(createOrderDto: CreateOrderDto): Promise<Order> {
    try {
      const user = await this.userService.findOne(createOrderDto.userId);
      const address = await this.addressService.findOne(createOrderDto.userId);

      const newOrder = this.OrderRepository.create({
        user,
        address,
        discount_code: createOrderDto.discount_code || null,
        status: createOrderDto.status || OrderStatus.PENDING,
        paid_time: createOrderDto.paid_time
          ? new Date(createOrderDto.paid_time)
          : null,
      });

      const saveOrder = await this.OrderRepository.save(newOrder);
      let totalPrice = 0;
      if (createOrderDto.items && createOrderDto.items.length > 0) {
        const orderItems = createOrderDto.items.map(async (item) => {
          const product = await this.productService.findOne(item.productId);
          totalPrice += product.price;
          const orderItem = this.OrderItemRepository.create({
            order: saveOrder,
            product,
          });
          return this.OrderItemRepository.save(orderItem);
        });
        await Promise.all(orderItems);
      }
      await this.OrderRepository.update(
        { id: saveOrder.id },
        {
          total_price: totalPrice,
        },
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
        throw new NotFoundException(`Order with ID:${saveOrder.id} not found`);
      }
      //  Create Factor
      this.eventEmitter.emit('factor.create', orderCompleteData)
      // Send message
      this.eventEmitter.emit('sms.send',{
        message: `Hello! the order with number ${orderCompleteData.id} created successfully `,
        mobile: user.mobile
      })
      return orderCompleteData;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new BadRequestException('Error creating order');
    }
  }

  async findAll(limit: number = 10, page: number = 1) {
    try {
      const query = this.OrderRepository.createQueryBuilder('orders')
        .leftJoinAndSelect('orders.items', 'items')
        .leftJoinAndSelect('items.product', 'product')
        .leftJoinAndSelect('orders.user', 'user')
        .leftJoinAndSelect('orders.address', 'address')
        .skip((page - 1) * limit)
        .take(limit)
        .orderBy('orders.created_at', 'DESC');

      return await query.getMany();
    } catch (error) {
      throw new BadRequestException('Error retrieving orders');
    }
  }

  async findOne(id: number) {
    try {
      const order = await this.OrderRepository.findOne({
        where: { id },
        relations: {
          items: { product: true },
          user: true,
          address: true,
        },
      });

      if (!order) {
        throw new NotFoundException(`Order with ID:${id} not found`);
      }

      return order;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new BadRequestException('Error retrieving order');
    }
  }

  async update(id: number, updateOrderDto: UpdateOrderDto) {
    try {
      const order = await this.findOne(id);

      if (updateOrderDto.addressId) {
        order.addressId = updateOrderDto.addressId;
      }
      if (updateOrderDto.status) {
        order.status = updateOrderDto.status;
      }
      if (updateOrderDto.paid_time) {
        order.paid_time = new Date(updateOrderDto.paid_time);
      }

      return await this.OrderRepository.save(order);
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new BadRequestException('Error updating order');
    }
  }

  async remove(id: number) {
    try {
      const result = await this.OrderRepository.delete(id);

      if (result.affected === 0) {
        throw new NotFoundException(`Order with ID:${id} not found`);
      }
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new BadRequestException('Error deleting order');
    }
  }
  async startPayment(orderId: number) {
    const order = await this.findOne(orderId);
    const request = await this.httpService.post(
      'https://gateway.zibal.ir/v1/request',
      {
        merchant: process.env.ZIBAL_MERCHANT,
        amount: order.total_price * 10,
        callbackUrl: 'http://localhost',
        orderId,
      },
    ); //* (amount * 10 ) Convert Toman to Rial
    const constResponseBody = await lastValueFrom(request);
    return constResponseBody.data;
  }
  async verifyPayment(trackId: number, orderId: number) {
    const request = await this.httpService.post(
      'https://gateway.zibal.ir/v1/verify',
      {
        merchant: process.env.ZIBAL_MERCHANT,
        trackId: trackId,
      },
    );
    const responseBody = await lastValueFrom(request);

    if (responseBody.data.result === 100) {
      const order = await this.findOne(orderId);
      order.status = OrderStatus.COMPLETED
      order.paid_time = new Date()
      await this.OrderRepository.save(order)
    }

    return responseBody.data;
  }
}
