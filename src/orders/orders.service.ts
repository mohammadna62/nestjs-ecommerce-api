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
import Role from '../users/enums/Role.js';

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

  private sanitizeOrder(order: Order) {
    if (order.user) {
      const { password, ...safeUser } = order.user;

      return {
        ...order,
        user: safeUser,
      };
    }

    return order;
  }

  private isAdminOrModerator(role: Role): boolean {
    return role === Role.admin || role === Role.Moderator;
  }

  // Internal method: loads the original TypeORM entity.
  private async findOrderById(id: number): Promise<Order> {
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

  // Create order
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

          const quantity = item.quantity;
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

      const orderCompleteData = await this.findOrderById(saveOrder.id);

      // Do not expose password through internal events.
      const safeOrderData = this.sanitizeOrder(orderCompleteData);

      this.eventEmitter.emit('factor.create', safeOrderData);

      this.eventEmitter.emit('sms.send', {
        message: 'Your order has been created successfully.',
        mobile: user.mobile,
      });

      return safeOrderData;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      throw new BadRequestException('Error creating order');
    }
  }

  // Get all orders (admin/moderator route)
  async findAll(limit: number, page: number) {
    const [result, total] = await this.OrderRepository.createQueryBuilder(
      'order',
    )
      .leftJoinAndSelect('order.items', 'items')
      .leftJoinAndSelect('items.product', 'product')
      .leftJoinAndSelect('order.user', 'user')
      .leftJoinAndSelect('order.address', 'address')
      .orderBy('order.created_at', 'DESC')
      .take(limit)
      .skip((page - 1) * limit)
      .getManyAndCount();

    return {
      data: result.map((order) => this.sanitizeOrder(order)),
      total,
      page,
      limit,
    };
  }

  // Get one order with ownership check
  async findOne(id: number, userId: number, role: Role) {
    const isAdmin = this.isAdminOrModerator(role);

    const order = await this.OrderRepository.findOne({
      where: isAdmin ? { id } : { id, user: { id: userId } },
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

    return this.sanitizeOrder(order);
  }

  // Update order with ownership check
  async update(
    id: number,
    userId: number,
    role: Role,
    updateOrderDto: UpdateOrderDto,
  ) {
    const order = await this.findOrderById(id);

    const isAdmin = this.isAdminOrModerator(role);

    // Regular users can only update their own orders.
    if (!isAdmin && order.user.id !== userId) {
      throw new NotFoundException('Order not found');
    }

    // Orders cannot be updated after payment.
    if (order.status !== OrderStatus.PENDING) {
      throw new BadRequestException('Only pending orders can be updated');
    }

    // Only the delivery address can be updated.
    if (updateOrderDto.addressId !== undefined) {
      order.address = await this.addressService.findOneByUser(
        updateOrderDto.addressId,
        order.user.id,
      );
    }

    const updatedOrder = await this.OrderRepository.save(order);

    return this.sanitizeOrder(updatedOrder);
  }

  // Remove order with ownership check
  async remove(id: number, userId: number, role: Role) {
    const isAdmin = this.isAdminOrModerator(role);

    const order = await this.findOrderById(id);

    if (!isAdmin && order.user.id !== userId) {
      throw new NotFoundException('Order not found');
    }

    await this.OrderRepository.remove(order);

    return {
      message: 'Order deleted successfully',
    };
  }

  // Start payment with ownership check
  async startPayment(orderId: number, userId: number, role: Role) {
    try {
      const isAdmin = this.isAdminOrModerator(role);

      const order = await this.findOrderById(orderId);

      if (!isAdmin && order.user.id !== userId) {
        throw new NotFoundException('Order not found');
      }

      if (order.status === OrderStatus.COMPLETED) {
        throw new BadRequestException('Order has already been paid');
      }

      const response = await lastValueFrom(
        this.httpService.post('https://gateway.zibal.ir/v1/request', {
          merchant: process.env.ZIBAL_MERCHANT,
          amount: Number(order.total_price) * 10,
          callbackUrl: process.env.PAYMENT_CALLBACK_URL,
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

  // Verify payment with ownership check
  async verifyPayment(
    trackId: number,
    orderId: number,
    userId: number,
    role: Role,
  ) {
    try {
      const isAdmin = this.isAdminOrModerator(role);

      const order = await this.findOrderById(orderId);

      if (!isAdmin && order.user.id !== userId) {
        throw new NotFoundException('Order not found');
      }

      if (order.status === OrderStatus.COMPLETED) {
        throw new BadRequestException('Order has already been paid');
      }

      const response = await lastValueFrom(
        this.httpService.post('https://gateway.zibal.ir/v1/verify', {
          merchant: process.env.ZIBAL_MERCHANT,
          trackId,
        }),
      );

      if (response.data.result !== 100) {
        return response.data;
      }

      // Check the verified amount if the gateway returns it.
      if (
        response.data.amount !== undefined &&
        Number(response.data.amount) !== Number(order.total_price) * 10
      ) {
        throw new BadRequestException('Payment amount mismatch');
      }

      order.status = OrderStatus.COMPLETED;
      order.paid_time = new Date();

      await this.OrderRepository.save(order);

      return response.data;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      throw new BadRequestException('Error verifying payment');
    }
  }
}
