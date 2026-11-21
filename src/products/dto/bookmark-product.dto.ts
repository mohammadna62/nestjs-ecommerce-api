
import { IsInt, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class BookmarkProductDto {
  @ApiProperty({
    description: 'ID of the product to bookmark',
    example: 1,
    type: Number,
    minimum: 1,
  })
  @IsInt({ message: 'Product ID must be an integer' })
  @Min(1, { message: 'Product ID must be greater than zero' })
  product_id: number;

  @ApiProperty({
    description: 'ID of the user creating the bookmark',
    example: 1,
    type: Number,
    minimum: 1,
  })
  @IsInt({ message: 'User ID must be an integer' })
  @Min(1, { message: 'User ID must be greater than zero' })
  user_id: number;
}
