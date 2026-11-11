import {
  IsNotEmpty,
  IsEnum,
  IsOptional,
  IsNumberString,
  IsDateString,
  IsArray,
  ArrayMinSize,
  ValidateNested,
  IsNumber,
} from 'class-validator';
import { OrderStatus } from '../enums/order-status.enum.js';
import { Type } from 'class-transformer';
import { CreateOrderItemDto } from './create-order-item.dto.js';

export class CreateOrderDto {
  @IsNumber({}, { message: 'ID must be number' })
  userId: number;

  @IsNotEmpty({ message: 'Address ID is required' })
  @IsNumber({}, { message: 'Address must be number' })
  addressId: number;

  @IsNotEmpty({ message: 'Total price is required' })
  @IsNumberString({}, { message: 'Total price must be a valid numeric string' })
  total_price: number;

  @IsOptional()
  @IsNumberString(
    {},
    { message: 'Discount code must be a valid numeric string' },
  )
  discount_code?: string;

  @IsOptional()
  @IsEnum(OrderStatus, { message: 'Status must be a valid order status' })
  status?: OrderStatus;

  @IsOptional()
  @IsDateString({}, { message: 'Paid time must be a valid ISO date string' })
  paid_time?: Date;

  @IsArray({ message: 'Items must be an array' })
  @ArrayMinSize(1, { message: 'Order must contain at least one item' })
  @ValidateNested({ each: true })
  @Type(() => CreateOrderItemDto)
  items: CreateOrderItemDto[];
}
