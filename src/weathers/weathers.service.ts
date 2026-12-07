import { Injectable } from '@nestjs/common';
import { WeatherApiService } from './api/weather.api.service.js';
@Injectable()
export class WeathersService {
  constructor(private readonly weatherService: WeatherApiService ){}
  getWeather(city?:string) {
    return this.weatherService.getCityDataV1(city)
  }

  
}
