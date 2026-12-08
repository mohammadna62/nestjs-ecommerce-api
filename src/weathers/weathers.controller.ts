import { Controller, Get, Query } from '@nestjs/common';
import { WeathersService } from './weathers.service.js';
import { Public } from '../auth/decorators/public.decorator.js';

@Public()
@Controller('weathers')
export class WeathersController {
  constructor(private readonly weathersService: WeathersService) {}

  @Get()
  create(@Query('city') city: string) {
    return this.weathersService.getWeather(city);
  }
}
