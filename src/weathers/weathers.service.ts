import { Inject, Injectable } from '@nestjs/common';
import { WeatherApiService } from './api/weather.api.service.js';
import { CACHE_MANAGER, Cache } from '@nestjs/cache-manager';
@Injectable()
export class WeathersService {
  constructor(
    private readonly weatherService: WeatherApiService,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
  ) {}
  async getWeather(city?: string) {
    // return this.weatherService.getCityData(city)

    await this.cacheManager.set(`weather : ${city}`, '2deg');
  }
}
