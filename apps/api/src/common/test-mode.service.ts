import { ForbiddenException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../entities/user.entity';
import { BalanceService } from './balance.service';

@Injectable()
export class TestModeService {
  constructor(
    private readonly config: ConfigService,
    @InjectRepository(User) private readonly users: Repository<User>,
    private readonly balance: BalanceService,
  ) {}

  isEnabled(): boolean {
    return this.config.get('TEST_MODE') === 'true';
  }

  assertEnabled(): void {
    if (!this.isEnabled()) throw new ForbiddenException('Test mode is disabled');
  }

  getTestAmounts() {
    return {
      ton: Number(this.config.get('TEST_BALANCE_TON') || 100),
      stars: Number(this.config.get('TEST_BALANCE_STARS') || 1000),
      gifts: Number(this.config.get('TEST_BALANCE_GIFTS') || 10),
    };
  }

  async applyTestBalances(userId: string) {
    this.assertEnabled();
    const target = this.getTestAmounts();
    const current = await this.balance.getBalances(userId);

    const tonDelta = target.ton - current.ton;
    const starsDelta = target.stars - current.stars;
    const giftsDelta = target.gifts - current.gifts;

    if (tonDelta !== 0) {
      await this.balance.adjust(userId, 'TON', tonDelta, 'test_balance');
    }
    if (starsDelta !== 0) {
      await this.balance.adjust(userId, 'STARS', starsDelta, 'test_balance');
    }
    if (giftsDelta !== 0) {
      await this.balance.adjust(userId, 'GIFTS', giftsDelta, 'test_balance');
    }

    return this.balance.getBalances(userId);
  }
}
