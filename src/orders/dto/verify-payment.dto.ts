
import { IsInt, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class VerifyPaymentDto {
  @ApiProperty({
    description: 'Payment tracking ID returned by the payment gateway',
    example: 123456789,
    type: Number,
    minimum: 1,
  })
  @IsInt({ message: 'Track ID must be an integer' })
  @Min(1, { message: 'Track ID must be greater than zero' })
  trackId: number;

  @ApiProperty({
    description: 'ID of the order associated with the payment',
    example: 1,
    type: Number,
    minimum: 1,
  })
  @IsInt({ message: 'Order ID must be an integer' })
  @Min(1, { message: 'Order ID must be greater than zero' })
  orderId: number;
}
