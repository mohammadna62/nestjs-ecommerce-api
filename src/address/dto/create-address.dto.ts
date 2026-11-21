import {
  IsNotEmpty,
  IsOptional,
  IsString,
  Length,
  IsNumber,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateAddressDto {
  @ApiProperty({
    description: 'ID of the user who owns this address',
    example: 12,
    type: Number,
  })
  @IsNumber()
  @IsNotEmpty({ message: 'User ID must be not empty' })
  userId: number;

  @ApiProperty({
    description: 'Province of the address',
    example: 'Tehran',
  })
  @IsString({ message: 'Province must be string' })
  @IsNotEmpty({ message: 'Province must be not empty' })
  province: string;

  @ApiProperty({
    description: 'City of the address',
    example: 'Tehran',
  })
  @IsString({ message: 'City must be string' })
  @IsNotEmpty({ message: 'City must be not empty' })
  city: string;

  @ApiPropertyOptional({
    description: '10-digit postal code',
    example: '1234567890',
    minLength: 10,
    maxLength: 10,
  })
  @Length(10, 10, { message: 'Postal code must be 10 digit' })
  @IsOptional()
  postal_code: string;

  @ApiProperty({
    description: 'Full street address',
    example: 'No. 15, Valiasr Street, Tehran',
  })
  @IsString({ message: 'Address must be string' })
  @IsNotEmpty({ message: 'Address must be not empty' })
  address: string;

  @ApiProperty({
    description: 'Mobile number of the address recipient',
    example: '09123456789',
    minLength: 11,
    maxLength: 11,
  })
  @IsString({ message: 'Mobile must be string' })
  @Length(11, 11, { message: 'Mobile must be 11 digit' })
  receiver_mobile: string;

  @ApiPropertyOptional({
    description: 'Additional address information',
    example: 'Second floor, Unit 4',
  })
  @IsOptional()
  @IsString({ message: 'description must be string' })
  description?: string;
}