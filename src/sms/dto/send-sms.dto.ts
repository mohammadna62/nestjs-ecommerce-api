import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsNotEmpty, IsString } from 'class-validator';

export class sendSmsDto {
  @ApiProperty({
    example: ['09121111111', '09122222222'],
    description: 'Phone Numbers',
    type: [String],
  })
  @IsArray({ message: 'The phone numbers must be array ' })
  mobile: string[];
  @ApiProperty({ example: 'Hello, this is a test sms', description: 'Text' })
  @IsString({ message: 'The sms must be string' })
  @IsNotEmpty({ message: 'SMS can not be empty' })
  message: string;
}
