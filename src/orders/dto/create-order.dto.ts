
import {
  IsArray,
  IsInt,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { CreateOrderItemDto } from './create-order-item.dto.js';

export class CreateOrderDto {
  @ApiProperty({
    description: 'ID of the delivery address belonging to the authenticated user',
    example: 1,
  })
  @IsInt()
  @Min(1)
  addressId: number;

  @ApiPropertyOptional({
    description: 'Discount code applied to the order',
    example: 'SUMMER2026',
  })
  @IsOptional()
  @IsString()
  discount_code?: string;

  @ApiProperty({
    description: 'List of products included in the order',
    type: [CreateOrderItemDto],
    example: [
      {
        productId: 1,
        quantity: 2,
      },
      {
        productId: 2,
        quantity: 1,
      },
    ],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateOrderItemDto)
  items: CreateOrderItemDto[];
}
