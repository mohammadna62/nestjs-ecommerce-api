
import { IsInt, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class PaymentOrderDto {
  @ApiProperty({
    description: 'ID of the order to initiate payment for',
    example: 1,
    type: Number,
    minimum: 1,
  })
  @IsInt({ message: 'Order ID must be an integer' })
  @Min(1, { message: 'Order ID must be greater than zero' })
  orderId: number;
}
