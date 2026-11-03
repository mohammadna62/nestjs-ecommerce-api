import { IsNotEmpty, IsOptional, IsString, Length } from 'class-validator';

export class CreateAddressDto {

  @IsNotEmpty({ message: 'User ID must be not empty' })
  userId: number;

  @IsString({ message: 'Province must be string' })
  @IsNotEmpty({ message: 'Province must be not empty' })
  province: string;

  @IsString({ message: 'City must be string' })
  @IsNotEmpty({ message: 'City must be not empty' })
  city: string;

  @Length(10, 10, { message: 'Postal code must be 10 digit' })
  @IsOptional()
  postal_code: string;

  @IsString({ message: 'Address must be string' })
  @IsNotEmpty({ message: 'Address must be not empty' })
  address: string;

  @IsString({ message: 'Mobile must be string' })
  @Length(11, 11, { message: 'Mobile must be 11 digit' })
  receiver_mobile: string;

  @IsOptional()
  @IsString({ message: 'description must be string' })
  description?: string;
}
