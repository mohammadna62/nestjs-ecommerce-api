
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateTicketDto } from './dto/create-ticket.dto.js';
import { InjectRepository } from '@nestjs/typeorm';
import { Ticket } from './entities/ticket.entity.js';
import { Repository } from 'typeorm';
import { UsersService } from '../users/users.service.js';

@Injectable()
export class TicketsService {
  constructor(
    @InjectRepository(Ticket)
    private readonly ticketRepository: Repository<Ticket>,

    private readonly userService: UsersService,
  ) {}

  private sanitizeTicket(ticket: Ticket) {
    const safeTicket = { ...ticket };

    if (safeTicket.user) {
      const {
        id,
        display_name,
        mobile,
        created_at,
        updated_at,
      } = safeTicket.user;

      safeTicket.user = {
        id,
        display_name,
        mobile,
        created_at,
        updated_at,
      } as Ticket['user'];
    }

    if (safeTicket.replies?.length) {
      safeTicket.replies = safeTicket.replies.map((reply) =>
        this.sanitizeTicket(reply),
      ) as Ticket['replies'];
    }

    if (safeTicket.replyTo) {
      safeTicket.replyTo = {
        id: safeTicket.replyTo.id,
        title: safeTicket.replyTo.title,
        subject: safeTicket.replyTo.subject,
        description: safeTicket.replyTo.description,
        created_at: safeTicket.replyTo.created_at,
        updated_at: safeTicket.replyTo.updated_at,
        replyTo: null,
      } as Ticket['replyTo'];
    }

    return safeTicket;
  }

  async create(
    userId: number,
    createTicketDto: CreateTicketDto,
  ) {
    const { replyTo, ...ticketDto } = createTicketDto;

    const user = await this.userService.findOne(userId);

    let replyToTicket: Ticket | null = null;

    if (replyTo) {
      replyToTicket = await this.ticketRepository.findOne({
        where: { id: replyTo },
        relations: { replyTo: true },
      });

      if (!replyToTicket) {
        throw new NotFoundException('Parent ticket not found');
      }

      if (replyToTicket.replyTo) {
        throw new BadRequestException(
          'You can not reply to this ticket',
        );
      }
    }

    const ticket = this.ticketRepository.create({
      ...ticketDto,
      user,
      replyTo: replyToTicket,
    });

    const savedTicket = await this.ticketRepository.save(ticket);

    return this.sanitizeTicket(savedTicket);
  }

  async findAll(limit: number = 10, page: number = 1) {
    try {
      const tickets = await this.ticketRepository
        .createQueryBuilder('tickets')
        .where('tickets.replyToId IS NULL')
        .skip((page - 1) * limit)
        .take(limit)
        .getMany();

      return tickets.map((ticket) =>
        this.sanitizeTicket(ticket),
      );
    } catch {
      throw new BadRequestException('Error retrieving data');
    }
  }

  async findOne(id: number) {
    const ticket = await this.ticketRepository.findOne({
      where: { id },
      relations: {
        user: true,
        replies: { user: true },
        replyTo: { user: true },
      },
    });

    if (!ticket) {
      throw new NotFoundException('Ticket not found');
    }

    return this.sanitizeTicket(ticket);
  }
}
