import { IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class PermissionToRoleDto {
  @ApiProperty({
    description: 'Permission Id must be Number',
    example: '1',
    type: Number,
  })
  @IsNotEmpty({ message: 'Role Id not be empty' })
  permissionId: number;

   @ApiProperty({
    description: 'Role Id must be Number',
    example: '1',
    type: Number,
  })
  @IsNotEmpty({ message: 'Role Id not be empty' })
  roleId: number;
}
