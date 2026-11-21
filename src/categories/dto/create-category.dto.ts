
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateCategoryDto {
  @ApiProperty({
    description: 'Name of the product category',
    example: 'Electronics',
    type: String,
    maxLength: 100,
  })
  @IsString()
  @IsNotEmpty({ message: 'Category title must not be empty' })
  @MaxLength(100, {
    message: 'Category title must not exceed 100 characters',
  })
  title: string;
}
