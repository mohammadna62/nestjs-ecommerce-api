import { IsNotEmpty, IsOptional, IsString, Length } from 'class-validator';

export class CreateTicketDto {
  @IsNotEmpty({ message: 'user Id must be not empty' })
  userId: number;
  @IsNotEmpty({ message: 'Title must be not empty' })
  @IsString({ message: 'Title must be string' })
  title: string;

  @IsNotEmpty({ message: 'Subject must be not empty' })
  @IsString({ message: 'Subject must be string' })
  subject: string;

  @IsNotEmpty({ message: 'Description must be not empty' })
  @IsString({ message: 'Description must be string' })
  description: string;

  @IsOptional()
  replyTo: number;
}
