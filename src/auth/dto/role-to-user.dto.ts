import { IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RoleToUserDto {
  @ApiProperty({
    description: 'User Id must be Number',
    example: '1',
    type: Number,
  })
  @IsNotEmpty({ message: 'Role Id not be empty' })
  userId: number;

   @ApiProperty({
    description: 'Role Id must be Number',
    example: '1',
    type: Number,
  })
  @IsNotEmpty({ message: 'Role Id not be empty' })
  roleId: number;
}
