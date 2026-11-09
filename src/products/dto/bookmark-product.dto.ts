import { IsInt, IsNotEmpty, IsNumber } from 'class-validator';

export class BookmarkProductDto {
  @IsNotEmpty({ message: 'Product ID must be not empty' })
  @IsNumber({}, { message: 'Product ID must be number' })
  @IsInt({ message: 'Product Id must be Int number' })
  product_id: number;

  @IsNotEmpty({ message: 'User ID must be not empty' })
  @IsNumber({}, { message: 'User ID must be number' })
  @IsInt({ message: 'User Id must be Int number' })
  user_id: number;
}
