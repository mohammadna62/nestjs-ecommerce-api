
import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Req,
  HttpStatus,
  Query,
  DefaultValuePipe,
  ParseIntPipe,
} from '@nestjs/common';

import { OrdersService } from './orders.service.js';
import { CreateOrderDto } from './dto/create-order.dto.js';
import { UpdateOrderDto } from './dto/update-order.dto.js';
import { PaymentOrderDto } from './dto/payment-order.dto.js';
import { VerifyPaymentDto } from './dto/verify-payment.dto.js';

import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
  ApiBody,
  ApiBearerAuth,
} from '@nestjs/swagger';

import { Roles } from '../auth/decorators/roles.decorator.js';
import Role from '../users/enums/Role.js';

@ApiBearerAuth()
@ApiTags('Order Management')
@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  @ApiOperation({
    summary: 'Create a new order',
    description:
      'Creates a new order with the specified products and delivery address.',
  })
  @ApiBody({
    type: CreateOrderDto,
  })
  @ApiResponse({
    status: 201,
    description: 'Order created successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid order data',
  })
  async create(
    @Req() request: { user: { userId: number } },
    @Body() createOrderDto: CreateOrderDto,
  ) {
    return this.ordersService.create(
      request.user.userId,
      createOrderDto,
    );
  }

  @Get()
  @Roles(Role.admin, Role.Moderator)
  @ApiOperation({
    summary: 'Retrieve all orders',
    description: 'Returns a paginated list of orders.',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    example: 10,
    description: 'Number of orders per page. Defaults to 10.',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    example: 1,
    description: 'Page number. Defaults to 1.',
  })
  @ApiResponse({
    status: 200,
    description: 'Orders retrieved successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid pagination parameters',
  })
  async findAll(
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe)
    limit: number,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe)
    page: number,
  ) {
    return this.ordersService.findAll(limit, page);
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Retrieve an order by ID',
    description: 'Returns the details of a specific order.',
  })
  @ApiParam({
    name: 'id',
    type: Number,
    example: 1,
    description: 'Order ID',
  })
  @ApiResponse({
    status: 200,
    description: 'Order retrieved successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid order ID',
  })
  @ApiResponse({
    status: 404,
    description: 'Order not found',
  })
  async findOne(
    @Param('id', ParseIntPipe) id: number,
    @Req() request: { user: { userId: number; role: Role } },
  ) {
    const { userId, role } = request.user;

    return this.ordersService.findOne(id, userId, role);
  }

  @Patch(':id')
  @ApiOperation({
    summary: 'Update an order',
    description: 'Updates the specified order using the provided fields.',
  })
  @ApiParam({
    name: 'id',
    type: Number,
    example: 1,
    description: 'Order ID',
  })
  @ApiBody({
    type: UpdateOrderDto,
  })
  @ApiResponse({
    status: 200,
    description: 'Order updated successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid order ID or update data',
  })
  @ApiResponse({
    status: 404,
    description: 'Order not found',
  })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Req() request: { user: { userId: number; role: Role } },
    @Body() updateOrderDto: UpdateOrderDto,
  ) {
    const { userId, role } = request.user;

    return this.ordersService.update(
      id,
      userId,
      role,
      updateOrderDto,
    );
  }

  @Delete(':id')
  @ApiOperation({
    summary: 'Delete an order',
    description: 'Deletes an order by its ID.',
  })
  @ApiParam({
    name: 'id',
    type: Number,
    example: 1,
    description: 'Order ID',
  })
  @ApiResponse({
    status: 200,
    description: 'Order deleted successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid order ID',
  })
  @ApiResponse({
    status: 404,
    description: 'Order not found',
  })
  async remove(
    @Param('id', ParseIntPipe) id: number,
    @Req() request: { user: { userId: number; role: Role } },
  ) {
    const { userId, role } = request.user;

    return this.ordersService.remove(id, userId, role);
  }

  @Post('start-payment')
  @ApiOperation({
    summary: 'Initiate order payment',
    description:
      'Creates a payment request for the specified order and returns the payment gateway URL.',
  })
  @ApiBody({
    type: PaymentOrderDto,
  })
  @ApiResponse({
    status: 201,
    description: 'Payment request created successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid order ID or payment request',
  })
  async startPayment(
    @Body() paymentOrderDto: PaymentOrderDto,
    @Req() request: { user: { userId: number; role: Role } },
  ) {
    const { userId, role } = request.user;

    const responsePayment = await this.ordersService.startPayment(
      paymentOrderDto.orderId,
      userId,
      role,
    );

    return {
      ...responsePayment,
      payment_url: process.env.PAYMENT_URL + responsePayment.trackId,
    };
  }

  @Post('verify-payment')
  @ApiOperation({
    summary: 'Verify order payment',
    description:
      'Verifies the payment transaction associated with the specified order.',
  })
  @ApiBody({
    type: VerifyPaymentDto,
  })
  @ApiResponse({
    status: 200,
    description: 'Payment transaction verified successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid payment verification data',
  })
  @ApiResponse({
    status: 404,
    description: 'Order or payment transaction not found',
  })
  async verifyPayment(
    @Body() verifyPaymentDto: VerifyPaymentDto,
    @Req() request: { user: { userId: number; role: Role } },
  ) {
    const { userId, role } = request.user;

    return this.ordersService.verifyPayment(
      verifyPaymentDto.trackId,
      verifyPaymentDto.orderId,
      userId,
      role,
    );
  }
}
