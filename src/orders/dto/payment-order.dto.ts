import { IsNotEmpty, IsNumber } from 'class-validator';

export class PaymentOrderDto {
  @IsNotEmpty({ message: 'Order ID is required' })
  @IsNumber()
  orderId: number;
}
