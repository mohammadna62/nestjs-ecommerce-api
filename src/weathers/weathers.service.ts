import { Inject, Injectable } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';
import { WeatherApiService } from './api/weather.api.service.js';
import { RedisService } from '../redis/redis.service.js';

@Injectable()
export class WeathersService {
  constructor(
    private readonly weatherService: WeatherApiService,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
    private redisService: RedisService,
  ) {}

  async getWeather(city: string) {
    const weatherPattern = `weather:city:${city}`;
    const timeLimit = 10; //* Minutes

    const cacheData = await this.redisService.get(weatherPattern);

    if (cacheData) {
      return JSON.parse(cacheData);
    }
    const result = await this.weatherService.getCityData(city);
    await this.redisService.set(
      weatherPattern,
      JSON.stringify(result),
      timeLimit * 60, //* Per Second,
    );

    return result;
  }
}
