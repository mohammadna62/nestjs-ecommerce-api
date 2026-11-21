
import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

import { Transform } from 'class-transformer';
import {
  ApiProperty,
  ApiPropertyOptional,
} from '@nestjs/swagger';

import UserRoleEnum from '../enums/userRoleEnum.js';

export class CreateUserDto {
  @ApiProperty({
    example: '09123456789',
    description: 'User mobile number (exactly 11 digits)',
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
    example: 'Alex',
    description: 'User display name',
    type: String,
  })
  @IsString({ message: 'Name must be a string' })
  @IsNotEmpty({ message: 'Name must not be empty' })
  display_name: string;

  @ApiProperty({
    example: '12345678',
    description: 'User password (8 to 16 characters)',
    type: String,
    minLength: 8,
    maxLength: 16,
  })
  @IsString({ message: 'Password must be a string' })
  @IsNotEmpty({ message: 'Password must not be empty' })
  @MinLength(8, {
    message: 'Password must be at least 8 characters',
  })
  @MaxLength(16, {
    message: 'Password must not exceed 16 characters',
  })
  password: string;

  @ApiPropertyOptional({
    enum: UserRoleEnum,
    description: 'User role',
    example: 'user',
  })
  @IsOptional()
  @IsEnum(UserRoleEnum, {
    message: 'Role must be a valid user role',
  })
  role?: UserRoleEnum;
}
