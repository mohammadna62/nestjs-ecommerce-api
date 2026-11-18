import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  isString,
  Length,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';
import UserRoleEnum from '../enums/userRoleEnum.js';
import { Transform } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateUserDto {
  @ApiProperty({ example: '0912123456789', description: 'Mobile Number' })
  @IsNotEmpty({ message: 'Mobile not be empty' })
  @IsString({ message: 'Mobile must be string' })
  @Matches(/^\d{11}$/, {
    message: 'Mobile must be exactly 11 digits',
  })
  @Transform(({ value }) => value.trim())
  mobile: string;

  @ApiProperty({ example: 'Alex', description: ' Display Name' })
  @IsString({ message: 'Name must be string' })
  @IsNotEmpty({ message: 'Name not be empty' })
  display_name: string;

  @ApiPropertyOptional({ example: '12345678', description: 'Password' })
  @IsString({ message: 'Password must be string' })
  @IsOptional()
  @MinLength(8, { message: 'Password must be min 8 character' })
  @MaxLength(16, { message: 'Password must be max 16 character' })
  password: string;

  @ApiPropertyOptional({ 
    enum: UserRoleEnum,
    description:"User Role",
    example:"user"
   })
  @IsEnum(UserRoleEnum, {
    message: 'Status must be User or Admin',
  })
  @IsOptional()
  role: UserRoleEnum;
}
