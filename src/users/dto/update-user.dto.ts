import { IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import UserRoleEnum from '../enums/userRoleEnum.js';


export class UpdateUserDto {
  @IsString({ message: 'Name must be string' })
  @IsNotEmpty({ message: 'Name not be empty' })
  display_name: string;

  @IsEnum(UserRoleEnum, {
    message: 'Status must be User or Admin',
  })
  @IsOptional()
  role: UserRoleEnum;
}
