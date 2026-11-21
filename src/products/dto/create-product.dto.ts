
import {
  IsArray,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Min,
  ArrayNotEmpty,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateProductDto {
  @ApiProperty({
    description: 'Name of the product',
    example: 'iPhone 16 Pro',
    type: String,
  })
  @IsString()
  @IsNotEmpty({ message: 'Product title must not be empty' })
  title: string;

  @ApiProperty({
    description: 'Price of the product',
    example: 75000000,
    type: Number,
    minimum: 0,
  })
  @IsInt({ message: 'Product price must be an integer' })
  @Min(0, { message: 'Product price cannot be negative' })
  price: number;

  @ApiProperty({
    description: 'Detailed description of the product',
    example: 'Apple iPhone 16 Pro with 256GB storage.',
    type: String,
  })
  @IsString()
  @IsNotEmpty({ message: 'Product description must not be empty' })
  description: string;

  @ApiProperty({
    description: 'Available stock quantity',
    example: 20,
    type: Number,
    minimum: 0,
  })
  @IsInt({ message: 'Stock must be an integer' })
  @Min(0, { message: 'Stock cannot be negative' })
  stock: number;

  @ApiPropertyOptional({
    description: 'IDs of the categories assigned to the product',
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
