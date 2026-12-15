import { IsInt, IsOptional, Min } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateOrderDto {
  @ApiPropertyOptional({
    description: 'New delivery address ID. The address must belong to the authenticated user.',
    example: 1,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  addressId?: number;
}