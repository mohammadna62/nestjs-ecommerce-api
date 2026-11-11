import { IsNotEmpty, IsNumber } from 'class-validator';

export class CreateOrderItemDto {
  @IsNotEmpty({ message: 'Product ID is required' })
  @IsNumber()
  productId: number;
}
