import { IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreatePermissionDto {
  @ApiProperty({
    description: 'Name must be string',
    example: 'user.create',
    type: String,
  })
  @IsNotEmpty({ message: 'Role Id not be empty' })
  name: string | string[];
}
