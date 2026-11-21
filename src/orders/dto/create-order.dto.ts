
import {
  IsEnum,
  IsOptional,
  IsDateString,
  IsArray,
  ArrayMinSize,
  ValidateNested,
  IsInt,
  IsString,
  Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { OrderStatus } from '../enums/order-status.enum.js';
import { CreateOrderItemDto } from './create-order-item.dto.js';

export class CreateOrderDto {
  @ApiProperty({
    description: 'ID of the user placing the order',
    example: 1,
    type: Number,
    minimum: 1,
  })
  @IsInt({ message: 'User ID must be an integer' })
  @Min(1, { message: 'User ID must be greater than zero' })
  userId: number;

  @ApiPropertyOptional({
    description: 'Current status of the order',
    enum: OrderStatus,
    example: OrderStatus.PENDING,
  })
  @IsOptional()
  @IsEnum(OrderStatus, {
    message: 'Status must be a valid order status',
  })
  status?: OrderStatus;

  @ApiPropertyOptional({
    description: 'Payment date and time in ISO 8601 format',
    example: '2026-11-21T10:30:00.000Z',
    type: String,
    format: 'date-time',
  })
  @IsOptional()
  @IsDateString(
    {},
    { message: 'Paid time must be a valid ISO date string' },
  )
  paid_time?: string;

  @ApiProperty({
    description: 'ID of the delivery address',
    example: 1,
    type: Number,
    minimum: 1,
  })
  @IsInt({ message: 'Address ID must be an integer' })
  @Min(1, { message: 'Address ID must be greater than zero' })
  addressId: number;

  @ApiPropertyOptional({
    description: 'Discount code applied to the order',
    example: 'SUMMER2026',
    type: String,
  })
  @IsOptional()
  @IsString({ message: 'Discount code must be a string' })
  discount_code?: string;

  @ApiProperty({
    description: 'List of products included in the order',
    type: [CreateOrderItemDto],
    example: [{ productId: 1 }, { productId: 2 }],
    minItems: 1,
  })
  @IsArray({ message: 'Items must be an array' })
  @ArrayMinSize(1, {
    message: 'Order must contain at least one item',
  })
  @ValidateNested({ each: true })
  @Type(() => CreateOrderItemDto)
  items: CreateOrderItemDto[];
}
