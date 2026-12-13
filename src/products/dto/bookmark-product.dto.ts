import { IsInt, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class BookmarkProductDto {
  @ApiProperty({
    description: 'ID of the product',
    example: 1,
    type: Number,
    minimum: 1,
  })
  @IsInt({ message: 'Product ID must be an integer' })
  @Min(1, { message: 'Product ID must be greater than zero' })
  product_id: number;
}
