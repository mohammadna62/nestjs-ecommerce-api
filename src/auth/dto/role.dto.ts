import { IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RoleDto {
  @ApiProperty({
    description: 'Name must be String',
    example: 'admin',
    type: String,
  })
  @IsNotEmpty({ message: 'Name not be empty' })
  @IsString({ message: 'Name be a string' })
  name: string;
}
