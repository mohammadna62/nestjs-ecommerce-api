
import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Min,
  MaxLength,
} from 'class-validator';

import {
  ApiProperty,
  ApiPropertyOptional,
} from '@nestjs/swagger';

export class CreateTicketDto {
  @ApiProperty({
    description: 'ID of the user creating the ticket',
    example: 1,
    type: Number,
    minimum: 1,
  })
  @IsInt({ message: 'User ID must be an integer' })
  @Min(1, { message: 'User ID must be greater than zero' })
  userId: number;

  @ApiProperty({
    description: 'Title of the support ticket',
    example: 'Problem with my order',
    type: String,
    maxLength: 255,
  })
  @IsString({ message: 'Title must be a string' })
  @IsNotEmpty({ message: 'Title must not be empty' })
  @MaxLength(255, {
    message: 'Title must not exceed 255 characters',
  })
  title: string;

  @ApiProperty({
    description: 'Subject of the support ticket',
    example: 'Payment issue',
    type: String,
    maxLength: 255,
  })
  @IsString({ message: 'Subject must be a string' })
  @IsNotEmpty({ message: 'Subject must not be empty' })
  @MaxLength(255, {
    message: 'Subject must not exceed 255 characters',
  })
  subject: string;

  @ApiProperty({
    description: 'Detailed description of the support request',
    example: 'My payment was successful, but the order status has not changed.',
    type: String,
  })
  @IsString({ message: 'Description must be a string' })
  @IsNotEmpty({ message: 'Description must not be empty' })
  description: string;

  @ApiPropertyOptional({
    description: 'ID of the ticket this ticket is replying to',
    example: 12,
    type: Number,
    minimum: 1,
  })
  @IsOptional()
  @IsInt({ message: 'Reply To must be an integer' })
  @Min(1, { message: 'Reply To must be greater than zero' })
  replyTo?: number;
}
