import { Controller, Get, Query } from '@nestjs/common';
import { WeathersService } from './weathers.service.js';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { Public } from '../auth/decorators/public.decorator.js';

@Public()
@ApiTags('Weathers')
@Controller('weathers')
export class WeathersController {
  constructor(private readonly weathersService: WeathersService) {}

  @Get()
  @ApiOperation({ summary: 'Get weather by city' })
  @ApiQuery({
    name: 'city',
    type: String,
    required: true,
    example: 'tehran',
    description: 'City name',
  })
  async create(@Query('city') city: string) {
    return this.weathersService.getWeather(city);
  }
}