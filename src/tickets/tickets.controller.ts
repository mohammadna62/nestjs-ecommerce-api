
import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Res,
  HttpStatus,
  Query,
  DefaultValuePipe,
  ParseIntPipe,
} from '@nestjs/common';

import { TicketsService } from './tickets.service.js';
import { CreateTicketDto } from './dto/create-ticket.dto.js';

import type { Response } from 'express';

import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiParam,
  ApiQuery,
  ApiBearerAuth,
} from '@nestjs/swagger';


@ApiBearerAuth()
@ApiTags('Tickets Management')
@Controller('tickets')
export class TicketsController {
  constructor(
    private readonly ticketsService: TicketsService,
  ) {}

  // Create a new ticket
  @Post()
  @ApiOperation({
    summary: 'Create a new ticket',
    description: 'Creates a new support ticket.',
  })
  @ApiBody({
    type: CreateTicketDto,
    description: 'Ticket information',
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Ticket created successfully.',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid ticket data.',
  })
  async create(
    @Body() createTicketDto: CreateTicketDto,
    @Res() res: Response,
  ) {
    const newTicket = await this.ticketsService.create(
      createTicketDto,
    );

    return res.status(HttpStatus.CREATED).json({
      statusCode: HttpStatus.CREATED,
      data: newTicket,
      message: 'Ticket created successfully',
    });
  }

  // Get all tickets with pagination
  @Get()
  @ApiOperation({
    summary: 'Get all tickets',
    description: 'Returns a paginated list of support tickets.',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    example: 10,
    description: 'Number of tickets per page',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    example: 1,
    description: 'Page number',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Tickets retrieved successfully.',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid pagination parameters.',
  })
  async findAll(
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe)
    limit: number,

    @Query('page', new DefaultValuePipe(1), ParseIntPipe)
    page: number,

    @Res() res: Response,
  ) {
    const tickets = await this.ticketsService.findAll(
      limit,
      page,
    );

    return res.status(HttpStatus.OK).json({
      statusCode: HttpStatus.OK,
      data: tickets,
      message: 'Tickets retrieved successfully',
    });
  }

  // Get a ticket by ID
  @Get(':id')
  @ApiOperation({
    summary: 'Get a ticket by ID',
    description: 'Returns details of a specific support ticket.',
  })
  @ApiParam({
    name: 'id',
    type: Number,
    example: 1,
    description: 'Ticket ID',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Ticket retrieved successfully.',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Ticket not found.',
  })
  async findOne(
    @Param('id', ParseIntPipe) id: number,
    @Res() res: Response,
  ) {
    const ticket = await this.ticketsService.findOne(id);

    return res.status(HttpStatus.OK).json({
      statusCode: HttpStatus.OK,
      data: ticket,
      message: 'Ticket retrieved successfully',
    });
  }
}
