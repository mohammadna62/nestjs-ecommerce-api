import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Res,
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

import type { Response } from 'express';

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
  async create(@Body() createOrderDto: CreateOrderDto, @Res() res: Response) {
    const order = await this.ordersService.create(createOrderDto);

    return res.status(HttpStatus.CREATED).json({
      statusCode: HttpStatus.CREATED,
      data: order,
      message: 'Order created successfully',
    });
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
    @Res() res: Response,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe)
    limit: number,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe)
    page: number,
  ) {
    const orders = await this.ordersService.findAll(limit, page);

    return res.status(HttpStatus.OK).json({
      statusCode: HttpStatus.OK,
      data: orders,
      message: 'Orders retrieved successfully',
    });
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
  async findOne(@Param('id', ParseIntPipe) id: number, @Res() res: Response) {
    const order = await this.ordersService.findOne(id);

    return res.status(HttpStatus.OK).json({
      statusCode: HttpStatus.OK,
      data: order,
      message: 'Order retrieved successfully',
    });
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
    @Body() updateOrderDto: UpdateOrderDto,
  ) {
    return this.ordersService.update(id, updateOrderDto);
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
  async remove(@Param('id', ParseIntPipe) id: number) {
    return this.ordersService.remove(id);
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
    @Res() res: Response,
  ) {
    const responsePayment = await this.ordersService.startPayment(
      paymentOrderDto.orderId,
    );

    return res.status(HttpStatus.CREATED).json({
      statusCode: HttpStatus.CREATED,
      data: {
        ...responsePayment,
        payment_url: process.env.PAYMENT_URL + responsePayment.trackId,
      },
      message: 'Payment link created successfully',
    });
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
    @Res() res: Response,
  ) {
    const responsePayment = await this.ordersService.verifyPayment(
      verifyPaymentDto.trackId,
      verifyPaymentDto.orderId,
    );

    return res.status(HttpStatus.OK).json({
      statusCode: HttpStatus.OK,
      data: responsePayment,
      message: 'Transaction verified successfully',
    });
  }
}
