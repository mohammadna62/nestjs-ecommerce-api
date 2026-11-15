import { IsNotEmpty, IsNumber } from 'class-validator';

export class VerifyPaymentDto {
  @IsNotEmpty({ message: 'Track ID is required' })
  @IsNumber()
  trackId: number;

  @IsNotEmpty({ message: 'Order ID is required' })
  @IsNumber()
  orderId: number;
}
