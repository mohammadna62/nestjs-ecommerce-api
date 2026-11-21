
import { Transform } from 'class-transformer';
import {
  IsNotEmpty,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterDto {
  @ApiProperty({
    description: 'User mobile number (exactly 11 digits)',
    example: '09123456789',
    type: String,
  })
  @IsNotEmpty({ message: 'Mobile must not be empty' })
  @IsString({ message: 'Mobile must be a string' })
  @Matches(/^\d{11}$/, {
    message: 'Mobile must be exactly 11 digits',
  })
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  mobile: string;

  @ApiProperty({
    description: 'User password (8 to 16 characters)',
    example: '12345678',
    minLength: 8,
    maxLength: 16,
    type: String,
  })
  @IsString({ message: 'Password must be a string' })
  @MinLength(8, {
    message: 'Password must be at least 8 characters',
  })
  @MaxLength(16, {
    message: 'Password must not exceed 16 characters',
  })
  password: string;

  @ApiProperty({
    description: 'User display name',
    example: 'Alex',
    type: String,
  })
  @IsString({ message: 'Name must be a string' })
  @IsNotEmpty({ message: 'Name must not be empty' })
  display_name: string;
}
