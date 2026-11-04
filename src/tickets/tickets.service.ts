import {
  BadRequestException,
  Body,
  HttpStatus,
  Injectable,
  Res,
} from '@nestjs/common';
import { CreateTicketDto } from './dto/create-ticket.dto.js';
import { UpdateTicketDto } from './dto/update-ticket.dto.js';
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

    private readonly userService: UsersService,
  ) {}
  async create(@Body() createTicketDto: CreateTicketDto) :Promise<Ticket>{
    const { userId, replyTo, ...ticketDto } = createTicketDto;

    const user = await this.userService.findOne(userId);
    let replyToTicket = null;
    if (replyTo) {
      replyToTicket = await this.ticketRepository.findOne({
      where: { id: replyTo},
      relations:{replyTo:true}

      });
      
      if (replyToTicket?.replyTo) {
        throw new BadRequestException('You can not reply this ticket');
      }
    }

    const ticket = await this.ticketRepository.create({
      ...ticketDto,
      user,
      replyTo: replyToTicket,
    });

    return this.ticketRepository.save(ticket);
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
