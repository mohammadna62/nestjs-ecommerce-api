import { Inject, Injectable } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';
import { WeatherApiService } from './api/weather.api.service.js';

@Injectable()
export class WeathersService {
  constructor(
    private readonly weatherService: WeatherApiService,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
  ) {}

  async getWeather(city: string) {
    const weatherPattern = `weather:city:${city}`;
    const timeLimit = 10;

    const cacheData = await this.cacheManager.get<string>(weatherPattern);

    if (cacheData) {
      return JSON.parse(cacheData);
    }
    const result = await this.weatherService.getCityData(city);
    await this.cacheManager.set(
      weatherPattern,
      JSON.stringify(result),
      timeLimit * 60 * 1000,
    );

    return result;
  }
}
