import { Body, HttpStatus, Injectable, Res } from '@nestjs/common';
import { CreateTicketDto } from './dto/create-ticket.dto.js';
import { UpdateTicketDto } from './dto/update-ticket.dto.js';
import type { Response } from 'express';
import { InjectRepository } from '@nestjs/typeorm';
import { Ticket } from './entities/ticket.entity.js';
import { Repository } from 'typeorm';

@Injectable()
export class TicketsService {
  constructor(
    @InjectRepository(Ticket)
    private readonly ticketRepository:Repository<Ticket>){}
  async create(
      @Body() createTicketDto: CreateTicketDto,
      @Res() res: Response,
    ) {
      const ticket = await this.ticketRepository.create(createTicketDto);
      return res.status(HttpStatus.OK).json({
        statusCode: HttpStatus.OK,
        data: ticket,
        message: 'Address retrieved successfully',
      });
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
