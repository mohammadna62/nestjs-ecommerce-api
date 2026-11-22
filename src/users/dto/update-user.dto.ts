import { IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';

import { ApiPropertyOptional } from '@nestjs/swagger';
import Role from '../enums/Role.js';

export class UpdateUserDto {
  @ApiPropertyOptional({
    example: 'Alex',
    description: 'Updated user display name',
    type: String,
  })
  @IsOptional()
  @IsString({ message: 'Name must be a string' })
  @IsNotEmpty({ message: 'Name must not be empty' })
  display_name?: string;

  @ApiPropertyOptional({
    enum: Role,
    description: 'Updated user role',
    example: 'user',
  })
  @IsOptional()
  @IsEnum(Role, {
    message: 'Role must be a valid user role',
  })
  role?: Role;
}
