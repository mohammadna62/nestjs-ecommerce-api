
import {
  Injectable,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { Redis } from 'ioredis';

@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
  private client: Redis;

  // Initialize Redis connection when the module starts
  onModuleInit() {
    this.client = new Redis({
      host: 'localhost',
      port: 6379,
    });

    this.client.on('connect', () => {
      console.log('Connected to Redis ✅');
    });

    this.client.on('error', (err) => {
      console.log('Redis Error ❌:', err);
    });
  }

  // Store a value with an optional expiration time in seconds
  async set(key: string, value: string, ttl?: number) {
    if (ttl) {
      return await this.client.set(key, value, 'EX', ttl);
    }

    return await this.client.set(key, value);
  }

  // Retrieve a value by its key
  async get(key: string) {
    return await this.client.get(key);
  }

  // Delete a single key from Redis
  async delete(key: string) {
    return await this.client.del(key);
  }

  // Delete all keys matching the specified pattern
  async deleteByPattern(pattern: string) {
    const keys = await this.client.keys(pattern);

    if (keys.length > 0) {
      return await this.client.del(...keys);
    }

    return 0;
  }

  // Close Redis connection when the module is destroyed
  async onModuleDestroy() {
    await this.client.quit();
  }
}
