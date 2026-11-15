import { IsNotEmpty, IsNumber } from 'class-validator';

export class VerifyPaymentDto {
  @IsNotEmpty({ message: 'Track ID is required' })
  @IsNumber()
  trackId: number;
}
