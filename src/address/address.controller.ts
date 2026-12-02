import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  HttpStatus,
  Res,
  UseInterceptors,
} from '@nestjs/common';
import { AddressService } from './address.service.js';
import { CreateAddressDto } from './dto/create-address.dto.js';
import { UpdateAddressDto } from './dto/update-address.dto.js';
import type { Response } from 'express';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBody,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { Permissions } from '../auth/decorators/permissions.decorator.js';
import { LoggingInterceptor } from '../interceptors/logging.interceptor.js';

@ApiBearerAuth()
@ApiTags('Address Management')
@UseInterceptors(LoggingInterceptor)
@Controller('address')
export class AddressController {
  constructor(private readonly addressService: AddressService) {}

  @Post()
  @ApiOperation({
    summary: 'Create a new address',
    description: 'Creates a new address for a user.',
  })
  @ApiBody({ type: CreateAddressDto })
  @ApiResponse({
    status: 201,
    description: 'Address created successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid input data',
  })
  async create(
    @Body() createAddressDto: CreateAddressDto,
    @Res() res: Response,
  ) {
    const address = await this.addressService.create(createAddressDto);
    return res.status(HttpStatus.CREATED).json({
      statusCode: HttpStatus.CREATED,
      data: address,
      message: 'Address created successfully',
    });
  }

  @Get()
  @Permissions('address:all')
  @ApiOperation({
    summary: 'Retrieve all addresses',
    description: 'Returns a list of all registered addresses.',
  })
  @ApiResponse({
    status: 200,
    description: 'Addresses retrieved successfully',
  })
  async findAll(@Res() res: Response) {
    const addresses = await this.addressService.findAll();
    return res.status(HttpStatus.OK).json({
      statusCode: HttpStatus.OK,
      data: addresses,
      message: 'Address retrieved successfully',
    });
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Retrieve an address by ID',
    description: 'Returns the details of a specific address.',
  })
  @ApiParam({
    name: 'id',
    description: 'Address ID',
    example: 12,
    type: Number,
  })
  @ApiResponse({
    status: 200,
    description: 'Address retrieved successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Address not found',
  })
  async findOne(@Param('id') id: string, @Res() res: Response) {
    const address = await this.addressService.findOne(+id);
    return res.status(HttpStatus.OK).json({
      statusCode: HttpStatus.OK,
      data: address,
      message: 'Address retrieved successfully',
    });
  }

  @Patch(':id')
  @ApiOperation({
    summary: 'Update an address',
    description: 'Updates the information of an existing address.',
  })
  @ApiParam({
    name: 'id',
    description: 'Address ID',
    example: 12,
    type: Number,
  })
  @ApiBody({ type: UpdateAddressDto })
  @ApiResponse({
    status: 200,
    description: 'Address updated successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Address not found',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid input data',
  })
  async update(
    @Param('id') id: string,
    @Body() updateAddressDto: UpdateAddressDto,
    @Res() res: Response,
  ) {
    const address = await this.addressService.update(+id, updateAddressDto);
    return res.status(HttpStatus.OK).json({
      statusCode: HttpStatus.OK,
      data: address,
      message: 'Address updated successfully',
    });
  }

  @Delete(':id')
  @Permissions('address:delete:own')
  @ApiOperation({
    summary: 'Delete an address',
    description: 'Deletes an existing address by its ID.',
  })
  @ApiParam({
    name: 'id',
    description: 'Address ID',
    example: 12,
    type: Number,
  })
  @ApiResponse({
    status: 200,
    description: 'Address deleted successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Address not found',
  })
  async remove(@Param('id') id: string, @Res() res: Response) {
    await this.addressService.remove(+id);
    return res.status(HttpStatus.OK).json({
      statusCode: HttpStatus.OK,
      data: null,
      message: 'Address deleted successfully',
    });
  }
}
