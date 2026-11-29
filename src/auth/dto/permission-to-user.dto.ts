import { IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class PermissionToUserDto {
  @ApiProperty({
    description: 'User Id must be Number',
    example: '1',
    type: Number,
  })
  @IsNotEmpty({ message: 'Role Id not be empty' })
  userId: number;

   @ApiProperty({
    description: 'Permission Id must be Number',
    example: '1',
    type: Number,
  })
  @IsNotEmpty({ message: 'Permission Id not be empty' })
  permissionId: number;
}
