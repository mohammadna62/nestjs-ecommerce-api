import { Body, HttpStatus, Injectable, Res } from '@nestjs/common';
import { CreateTicketDto } from './dto/create-ticket.dto.js';
import { UpdateTicketDto } from './dto/update-ticket.dto.js';
import type { Response } from 'express';
import { InjectRepository } from '@nestjs/typeorm';
import { Ticket } from './entities/ticket.entity.js';
import { Repository } from 'typeorm';
import { User } from '../users/entities/user.entity.js';
import { UsersService } from '../users/users.service.js';

@Injectable()
export class TicketsService {
  constructor(
    @InjectRepository(Ticket)
    private readonly ticketRepository: Repository<Ticket>,
    @InjectRepository(User)
    private readonly userService: UsersService,
  ) {}
  async create(
    @Body() createTicketDto: CreateTicketDto,
    @Res() res: Response,
  ): Promise<Ticket> {
    const { userId, replyTo, ...ticketDto } = createTicketDto;

    const user = await this.userService.findOne(userId);

    const replyToTicket = await this.ticketRepository.findOneByOrFail({
      id: replyTo,
    });

    const ticket = await this.ticketRepository.create({
      ...ticketDto,
      user,
      replyTo: replyToTicket,
    });

     return this.ticketRepository.save(ticket)
     
  }
  async findAll() {
    return `This action returns all tickets`;
  }

  async findOne(id: number) {
    return `This action returns a #${id} ticket`;
  }

  async update(id: number, updateTicketDto: UpdateTicketDto) {
    return `This action updates a #${id} ticket`;
  }

  async remove(id: number) {
    return `This action removes a #${id} ticket`;
  }
}
