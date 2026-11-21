
import {
  IsArray,
  IsInt,
  IsOptional,
  IsString,
  IsNotEmpty,
  Min,
  ArrayNotEmpty,
} from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateProductDto {
  @ApiPropertyOptional({
    description: 'Updated name of the product',
    example: 'iPhone 16 Pro',
    type: String,
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'Product title must not be empty' })
  title?: string;

  @ApiPropertyOptional({
    description: 'Updated price of the product',
    example: 75000000,
    type: Number,
    minimum: 0,
  })
  @IsOptional()
  @IsInt({ message: 'Product price must be an integer' })
  @Min(0, { message: 'Product price cannot be negative' })
  price?: number;

  @ApiPropertyOptional({
    description: 'Updated description of the product',
    example: 'Apple iPhone 16 Pro with 256GB storage.',
    type: String,
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'Product description must not be empty' })
  description?: string;

  @ApiPropertyOptional({
    description: 'Updated available stock quantity',
    example: 20,
    type: Number,
    minimum: 0,
  })
  @IsOptional()
  @IsInt({ message: 'Stock must be an integer' })
  @Min(0, { message: 'Stock cannot be negative' })
  stock?: number;

  @ApiPropertyOptional({
    description: 'Updated category IDs assigned to the product',
    example: [1, 2],
    type: [Number],
    minItems: 1,
  })
  @IsOptional()
  @IsArray({ message: 'Category IDs must be an array' })
  @ArrayNotEmpty({ message: 'Category IDs cannot be empty' })
  @IsInt({
    each: true,
    message: 'Each category ID must be an integer',
  })
  @Min(1, {
    each: true,
    message: 'Each category ID must be greater than zero',
  })
  categoryIds?: number[];
}
