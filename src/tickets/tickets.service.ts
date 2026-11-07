import {
  BadRequestException,
  Body,
  HttpStatus,
  Injectable,
  NotFoundException,
  Res,
} from '@nestjs/common';
import { CreateTicketDto } from './dto/create-ticket.dto.js';
import { UpdateTicketDto } from './dto/update-ticket.dto.js';
import { InjectRepository } from '@nestjs/typeorm';
import { Ticket } from './entities/ticket.entity.js';
import { IsNull, Repository } from 'typeorm';
import { User } from '../users/entities/user.entity.js';
import { UsersService } from '../users/users.service.js';

@Injectable()
export class TicketsService {
  constructor(
    @InjectRepository(Ticket)
    private readonly ticketRepository: Repository<Ticket>,

    private readonly userService: UsersService,
  ) {}
  async create(@Body() createTicketDto: CreateTicketDto): Promise<Ticket> {
    const { userId, replyTo, ...ticketDto } = createTicketDto;

    const user = await this.userService.findOne(userId);
    let replyToTicket = null;
    if (replyTo) {
      replyToTicket = await this.ticketRepository.findOne({
        where: { id: replyTo },
        relations: { replyTo: true },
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
  async findAll(limit: number = 10, page: number = 1) {
    try {
      // const tickets = await this.ticketRepository.find({
      //   where:{
      //      replyTo:IsNull()
      //   },
      //   relations:{replyTo:true}
      //   ,
      //   skip:(page-1)*limit,
      //   take:limit
      // })
      // return tickets

      const Query = await this.ticketRepository
        .createQueryBuilder('tickets')
        .where('tickets.replyToId IS NULL')
        .skip((page - 1) * limit)
        .take(limit);

      return Query.getMany();
    } catch (error) {
      throw new BadRequestException('Error retrieving data');
    }
  }

  async findOne(id: number) {
    const ticket = await this.ticketRepository.findOneOrFail({
      where: { id },

      relations: { user: true, replies: true, replyTo: true },
    });

    if (!ticket) {
      throw new NotFoundException('User not found');
    }

    return ticket;
  }
}
