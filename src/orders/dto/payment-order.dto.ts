import { IsNotEmpty, IsNumber } from 'class-validator';

export class PaymentOrderDto {
  @IsNotEmpty({ message: 'Amount ID is required' })
  @IsNumber()
  amount: number;
}
