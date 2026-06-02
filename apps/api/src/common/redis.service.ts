import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

@Injectable()
export class RedisService implements OnModuleDestroy {
  private client: Redis;

  constructor(config: ConfigService) {
    const url = config.get<string>('REDIS_URL') ?? 'redis://localhost:6379';
    this.client = new Redis(url, {
      lazyConnect: true,
      maxRetriesPerRequest: 1,
      retryStrategy: () => null,
    });
  }

  get redis(): Redis {
    return this.client;
  }

  async rateLimit(key: string, limit: number, windowSec: number): Promise<boolean> {
    try {
      if (this.client.status !== 'ready') await this.client.connect();
      const count = await this.client.incr(key);
      if (count === 1) await this.client.expire(key, windowSec);
      return count <= limit;
    } catch {
      return true;
    }
  }

  onModuleDestroy() {
    this.client.disconnect();
  }
}
