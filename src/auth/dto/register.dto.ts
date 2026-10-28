import { Transform } from 'class-transformer';
import {
  IsNotEmpty,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

export class RegisterDto {
  @IsNotEmpty({ message: 'Mobile not be empty' })
  @IsString({ message: 'Mobile must be string' })
  @Matches(/^\d{11}$/, {
    message: 'Mobile must be exactly 11 digits',
  })
  @Transform(({ value }) => value.trim())
  mobile: string;

  @IsString({ message: 'Password must be string' })
  @MinLength(8, { message: 'Password must be min 8 character' })
  @MaxLength(16, { message: 'Password must be max 16 character' })
  password: string;

  @IsString({ message: 'Name must be string' })
  @IsNotEmpty({ message: 'Name not be empty' })
  display_name: string;
}
