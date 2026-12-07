import { Module } from '@nestjs/common';
import { WeathersService } from './weathers.service.js';
import { WeathersController } from './weathers.controller.js';
import { WeatherApiService } from './api/weather.api.service.js';
import { HttpModule } from '@nestjs/axios';

@Module({
  imports: [HttpModule],
  controllers: [WeathersController],
  providers: [WeathersService,WeatherApiService],
})
export class WeathersModule {}
