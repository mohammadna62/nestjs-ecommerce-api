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
} from '@nestjs/common';
import { OrdersService } from './orders.service.js';
import { CreateOrderDto } from './dto/create-order.dto.js';
import { UpdateOrderDto } from './dto/update-order.dto.js';
import type { Response } from 'express';
import { PaymentOrderDto } from './dto/payment-order.dto.js';
import { VerifyPaymentDto } from './dto/verify-payment.dto.js';
import { ApiTags } from '@nestjs/swagger';



@ApiTags("Order Management")
@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  async create(@Body() createOrderDto: CreateOrderDto, @Res() res: Response) {
    const order = await this.ordersService.create(createOrderDto);

    return res.status(HttpStatus.CREATED).json({
      statusCode: HttpStatus.CREATED,
      data: order,
      message: 'Order created successfully',
    });
  }

  @Get()
  async findAll(
    @Res() res: Response,
    @Query('limit') limit: number = 10,
    @Query('page') page: number = 1,
  ) {
    const orders = await this.ordersService.findAll(limit, page);
    return res.status(HttpStatus.OK).json({
      statusCode: HttpStatus.OK,
      data: orders,
      message: 'Orders retrieved successfully',
    });
  }

  @Get(':id')
  async findOne(@Param('id') id: string, @Res() res: Response) {
    const order = await this.ordersService.findOne(+id);
    return res.status(HttpStatus.OK).json({
      statusCode: HttpStatus.OK,
      data: order,
      message: 'Order retrieved successfully',
    });
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() updateOrderDto: UpdateOrderDto,
    @Res() res: Response,
  ) {
    return this.ordersService.update(+id, updateOrderDto);
  }

  @Delete(':id')
  async remove(@Param('id') id: string, @Res() res: Response) {
    return this.ordersService.remove(+id);
  }

  @Post('/start-payment')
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
  @Post('/verify-payment')
  async verifyPayment(
    @Body() verifyPaymentDto: VerifyPaymentDto,

    @Res() res: Response,
  ) {
    const responsePayment = await this.ordersService.verifyPayment(
      verifyPaymentDto.trackId,
      verifyPaymentDto.orderId,
    );

    return res.status(HttpStatus.CREATED).json({
      statusCode: HttpStatus.CREATED,
      data: {
        ...responsePayment,
        payment_url: process.env.PAYMENT_URL + responsePayment.trackId,
      },
      message: 'Transaction Processed successfully',
    });
  }
}
